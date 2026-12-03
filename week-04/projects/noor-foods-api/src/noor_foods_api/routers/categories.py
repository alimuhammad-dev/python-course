from fastapi import APIRouter, HTTPException, Response, status

from .. import crud
from ..dependencies import SessionDep
from ..models import Category, CategoryCreate, CategoryUpdate

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("")
def list_categories(session: SessionDep) -> list[Category]:
    return crud.list_categories(session)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_category(payload: CategoryCreate, session: SessionDep) -> Category:
    category = Category.model_validate(payload)
    session.add(category)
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


@router.patch("/{category_id}")
def update_category(category_id: int, payload: CategoryUpdate, session: SessionDep) -> Category:
    category = get_category(category_id, session)
    category.sqlmodel_update(dict(payload))
    session.commit()
    session.refresh(category)
    return category


@router.delete("/{category_id}", status_code=204)
def delete_category(category_id: int, session: SessionDep) -> Response:
    session.delete(get_category(category_id, session))
    session.commit()
    return Response(status_code=204)
