import base64
import binascii
from hashlib import sha256
from io import BytesIO

from PIL import Image
from fastapi import APIRouter, Depends, HTTPException, Response, status

from ..auth import require_admin
from .. import crud
from ..dependencies import SessionDep
from ..models import Category, CategoryCreate, CategoryImage, CategoryUpdate

router = APIRouter(prefix="/categories", tags=["categories"])


def save_image(category: Category, upload: str, session: SessionDep) -> None:
    if not upload:
        existing = session.get(CategoryImage, category.category_id)
        if existing:
            session.delete(existing)
        category.image_version = None
        return

    try:
        data = base64.b64decode(upload, validate=True)
        if len(data) > 2 * 1024 * 1024:
            raise ValueError
        with Image.open(BytesIO(data), formats=["JPEG", "PNG", "WEBP"]) as image:
            if image.width * image.height > 16_000_000:
                raise ValueError
            content_type = Image.MIME[image.format]
            image.load()
    except (ValueError, OSError, binascii.Error, Image.DecompressionBombError) as exc:
        raise HTTPException(422, "Choose a valid JPEG, PNG or WebP up to 2 MB and 16 megapixels.") from exc

    session.merge(CategoryImage(category_id=category.category_id, content_type=content_type, data=data))
    category.image_version = sha256(data).hexdigest()


@router.get("/{category_id}/image")
def read_image(category_id: int, session: SessionDep) -> Response:
    image = session.get(CategoryImage, category_id)
    if image is None:
        raise HTTPException(404, "No uploaded category image")
    return Response(content=image.data, media_type=image.content_type,
                    headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache"})


@router.get("")
def list_categories(session: SessionDep) -> list[Category]:
    return crud.list_categories(session)


@router.post("", dependencies=[Depends(require_admin)], status_code=status.HTTP_201_CREATED)
def create_category(payload: CategoryCreate, session: SessionDep) -> Category:
    category = Category.model_validate(payload)
    session.add(category)
    if payload.upload:
        session.flush()
        save_image(category, payload.upload, session)
    session.commit()
    session.refresh(category)
    return category


@router.get("/{category_id}")
def get_category(category_id: int, session: SessionDep) -> Category:
    category = session.get(Category, category_id)

    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    return category


@router.patch("/{category_id}", dependencies=[Depends(require_admin)])
def update_category(category_id: int, payload: CategoryUpdate, session: SessionDep) -> Category:
    category = session.get(Category, category_id, with_for_update=True)
    if category is None:
        raise HTTPException(404, "Category not found")
    changes = dict(payload)
    upload = changes.pop("upload", None)
    if upload is not None:
        save_image(category, upload, session)
    category.sqlmodel_update(changes)
    session.commit()
    session.refresh(category)
    return category


@router.delete("/{category_id}", dependencies=[Depends(require_admin)], status_code=204)
def delete_category(category_id: int, session: SessionDep) -> Response:
    session.delete(get_category(category_id, session))
    session.commit()
    return Response(status_code=204)
