"""Create credential and session storage."""
import sqlalchemy as sa
from alembic import op

revision = "1207a1b2c3d4"
down_revision = "b782ef31d4a9"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("login_accounts",
        sa.Column("email", sa.String(), primary_key=True),
        sa.Column("password_hash", sa.String(), nullable=False),
        sa.Column("customer_id", sa.Integer(), sa.ForeignKey("customers.customer_id"), unique=True))
    op.create_table("login_sessions",
        sa.Column("token_digest", sa.String(), primary_key=True),
        sa.Column("email", sa.String(), sa.ForeignKey("login_accounts.email", ondelete="CASCADE"), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False))


def downgrade():
    op.drop_table("login_sessions")
    op.drop_table("login_accounts")
