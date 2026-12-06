"""Duels: two takes heard one after the other, and which one the judge liked better.

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-06
"""

import sqlalchemy as sa
from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # NOTE: a new table, so its references can carry ON DELETE CASCADE: a duel goes with
    # either of its takes and with its judge
    op.create_table(
        "duel",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column(
            "take_a_id", sa.String(32), sa.ForeignKey("take.id", ondelete="CASCADE"), nullable=False
        ),
        sa.Column(
            "take_b_id", sa.String(32), sa.ForeignKey("take.id", ondelete="CASCADE"), nullable=False
        ),
        sa.Column("outcome", sa.String(4), nullable=False),
        sa.Column(
            "judge_id", sa.Integer(), sa.ForeignKey("person.id", ondelete="CASCADE"), nullable=False
        ),
        sa.Column("client_id", sa.String(64), unique=True),
    )
    op.create_index("ix_duel_take_a_id", "duel", ["take_a_id"])
    op.create_index("ix_duel_take_b_id", "duel", ["take_b_id"])
    op.create_index("ix_duel_judge_id", "duel", ["judge_id"])


def downgrade() -> None:
    op.drop_index("ix_duel_judge_id", "duel")
    op.drop_index("ix_duel_take_b_id", "duel")
    op.drop_index("ix_duel_take_a_id", "duel")
    op.drop_table("duel")
