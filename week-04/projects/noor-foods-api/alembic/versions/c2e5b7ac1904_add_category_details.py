"""Add category descriptions and photo choices."""

import sqlalchemy as sa
from alembic import op

revision = "c2e5b7ac1904"
down_revision = "5cbba97801a8"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("categories", sa.Column("description", sa.String(300), nullable=False, server_default=""))
    op.add_column("categories", sa.Column("photo", sa.String(20), nullable=False, server_default="auto"))


def downgrade() -> None:
    op.drop_column("categories", "photo")
    op.drop_column("categories", "description")
