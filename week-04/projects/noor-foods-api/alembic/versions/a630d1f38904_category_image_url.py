"""Allow a category to use a linked image."""

import sqlalchemy as sa
from alembic import op

revision = "a630d1f38904"
down_revision = "c2e5b7ac1904"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("categories", sa.Column("image_url", sa.Text(), nullable=False, server_default=""))


def downgrade() -> None:
    op.drop_column("categories", "image_url")
