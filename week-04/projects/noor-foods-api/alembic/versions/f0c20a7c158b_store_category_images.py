"""Store uploaded category images separately from catalog metadata."""

import sqlalchemy as sa
from alembic import op

revision = "f0c20a7c158b"
down_revision = "a630d1f38904"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("categories", sa.Column("image_version", sa.String(64)))
    op.create_table(
        "category_images",
        sa.Column("category_id", sa.Integer(), sa.ForeignKey("categories.category_id", ondelete="CASCADE"), primary_key=True),
        sa.Column("content_type", sa.String(20), nullable=False),
        sa.Column("data", sa.LargeBinary(), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("category_images")
    op.drop_column("categories", "image_version")
