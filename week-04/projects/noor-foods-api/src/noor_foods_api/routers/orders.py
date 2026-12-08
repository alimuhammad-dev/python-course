from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlmodel import col, select

from ..auth import require_admin, require_customer
from .. import crud
from ..dependencies import OrderDep, SessionDep
from ..models import ArchivedProduct, CartCheckout, Customer, Order, OrderCreate, OrderDetail, OrderItem, OrderRead, OrderStatus, OrderUpdate, Product, utc_now

router = APIRouter(tags=["orders"])


@router.get("/orders", dependencies=[Depends(require_admin)], response_model=list[OrderRead])
def list_orders(
    session: SessionDep,
    customer_id: int | None = None,
    order_status: Annotated[
        OrderStatus | None,
        Query(alias="status"),
    ] = None,
    city: str | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Any:
    return crud.list_orders(
        session,
        customer_id=customer_id,
        order_status=order_status,
        city=city,
        limit=limit,
        offset=offset,
    )


@router.post("/orders", dependencies=[Depends(require_admin)], response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, session: SessionDep) -> Any:
    return place_order(CartCheckout(items=[payload]), payload.customer_id, session)


@router.post("/orders/checkout", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def checkout(payload: CartCheckout, session: SessionDep, customer_id: Annotated[int, Depends(require_customer)]) -> Any:
    return place_order(payload, customer_id, session)


def place_order(payload: CartCheckout, customer_id: int, session: SessionDep) -> Any:
    if session.get(Customer, customer_id) is None:
        raise HTTPException(404, "Customer not found")

    quantities: dict[int, int] = {}
    for item in payload.items:
        quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity

    order = Order(customer_id=customer_id)
    for product_id, quantity in sorted(quantities.items()):
        product = session.get(Product, product_id, with_for_update=True)
        if product is None:
            raise HTTPException(404, "Product not found")
        if session.get(ArchivedProduct, product_id) is not None:
            raise HTTPException(409, "Archived products cannot be added to new orders")
        if product.is_discontinued or product.stock_quantity < quantity:
            raise HTTPException(409, f"{product.name} is unavailable in this quantity")
        order.items.append(OrderItem(
            product_id=product_id, quantity=quantity, unit_price=product.unit_price
        ))
        product.stock_quantity -= quantity
    session.add(order)
    session.commit()
    return order


@router.get("/orders/customers", dependencies=[Depends(require_admin)])
def customer_options(session: SessionDep, search: str = "") -> list[dict]:
    statement = select(Customer.customer_id, Customer.full_name)
    if search.strip():
        statement = statement.where(col(Customer.full_name).ilike(f"%{search.strip()}%"))
    statement = statement.order_by(Customer.full_name, Customer.customer_id).limit(50)
    return [
        {"id": customer_id, "name": name}
        for customer_id, name in session.exec(statement)
    ]


@router.get("/orders/{order_id}", dependencies=[Depends(require_admin)], response_model=OrderDetail)
def get_order(order: OrderDep) -> Any:
    return order


def lock_order(session: SessionDep, order_id: int) -> Order:
    order = session.get(Order, order_id, with_for_update=True)
    if order is None:
        raise HTTPException(404, "Order not found")
    return order


def restore_stock(session: SessionDep, order: Order) -> None:
    quantities = {item.product_id: item.quantity for item in order.items}
    products = session.exec(
        select(Product)
        .where(col(Product.product_id).in_(quantities))
        .order_by(col(Product.product_id))
        .with_for_update()
    ).all()
    for product in products:
        product.stock_quantity += quantities[product.product_id]


@router.patch("/orders/{order_id}", dependencies=[Depends(require_admin)], response_model=OrderRead)
def update_order(order_id: int, payload: OrderUpdate, session: SessionDep) -> Any:
    order = lock_order(session, order_id)
    if order.status == payload.status:
        return order
    if order.status in (OrderStatus.cancelled, OrderStatus.delivered):
        raise HTTPException(409, "A completed or cancelled order cannot change status")
    if payload.status == OrderStatus.cancelled:
        restore_stock(session, order)
    if payload.status == OrderStatus.delivered:
        order.delivered_at = utc_now()
    order.status = payload.status
    session.commit()
    return order


@router.delete("/orders/{order_id}", dependencies=[Depends(require_admin)], status_code=204)
def delete_order(order_id: int, session: SessionDep) -> Response:
    order = lock_order(session, order_id)
    if order.status not in (OrderStatus.cancelled, OrderStatus.delivered):
        restore_stock(session, order)
    session.delete(order)
    session.commit()
    return Response(status_code=204)
