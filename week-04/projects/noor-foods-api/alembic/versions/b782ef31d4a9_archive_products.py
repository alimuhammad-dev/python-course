"""Track archived products while retaining order item references."""

import sqlalchemy as sa
from alembic import op

revision = "b782ef31d4a9"
down_revision = "f0c20a7c158b"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "archived_products",
        sa.Column("product_id", sa.Integer(), sa.ForeignKey("products.product_id", ondelete="CASCADE"), primary_key=True),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )


def downgrade() -> None:
    op.drop_table("archived_products")
