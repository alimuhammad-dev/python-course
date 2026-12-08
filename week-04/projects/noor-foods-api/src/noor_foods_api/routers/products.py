from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from sqlmodel import select

from ..auth import require_admin
from .. import crud
from ..dependencies import LockedProductDep, ProductDep, SessionDep
from ..models import ArchivedProduct, Supplier, ProductCreate, ProductRead, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=list[ProductRead])
def list_products(
    session: SessionDep,
    archived: bool = False,
    category_id: int | None = None,
    search: str | None = None,
    in_stock: bool | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Any:
    return crud.list_products(
        session,
        archived=archived,
        category_id=category_id,
        search=search,
        in_stock=in_stock,
        limit=limit,
        offset=offset,
    )


@router.get("/suppliers", dependencies=[Depends(require_admin)])
def supplier_options(session: SessionDep) -> list[dict]:
    return [
        {"id": supplier_id, "name": name}
        for supplier_id, name in session.exec(
            select(Supplier.supplier_id, Supplier.name).order_by(Supplier.name)
        )
    ]


@router.get("/{product_id}", response_model=ProductRead)
def get_product(product: ProductDep) -> Any:
    return product


@router.post(
    "", dependencies=[Depends(require_admin)], response_model=ProductRead, status_code=status.HTTP_201_CREATED
)
def create_product(payload: ProductCreate, session: SessionDep) -> Any:
    return crud.create_product(session, payload)


@router.patch("/{product_id}", dependencies=[Depends(require_admin)], response_model=ProductRead)
def update_product(
    product: LockedProductDep, payload: ProductUpdate, session: SessionDep
) -> Any:
    if session.get(ArchivedProduct, product.product_id) is not None:
        raise HTTPException(409, "Restore the product before editing it")
    return crud.update_product(session, product, payload)


@router.delete("/{product_id}", dependencies=[Depends(require_admin)], status_code=status.HTTP_204_NO_CONTENT)
def archive_product(product: LockedProductDep, session: SessionDep) -> Response:
    crud.set_product_archived(session, product, archived=True)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.post("/{product_id}/restore", dependencies=[Depends(require_admin)], status_code=status.HTTP_204_NO_CONTENT)
def restore_product(product: LockedProductDep, session: SessionDep) -> Response:
    crud.set_product_archived(session, product, archived=False)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
