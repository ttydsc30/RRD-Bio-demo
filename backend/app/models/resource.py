from datetime import datetime
from decimal import Decimal

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class Resource(Base):
    __tablename__ = "resources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    resource_url: Mapped[str] = mapped_column(Text, unique=True, index=True)
    slug: Mapped[str | None] = mapped_column(String(255), unique=True, index=True, nullable=True)
    title: Mapped[str | None] = mapped_column(Text, nullable=True)
    domain: Mapped[str | None] = mapped_column(String(255), index=True, nullable=True)
    http_content_type: Mapped[str | None] = mapped_column(Text, nullable=True)
    resource_format: Mapped[str | None] = mapped_column(String(120), index=True, nullable=True)
    url_accessible: Mapped[bool | None] = mapped_column(Boolean, index=True, nullable=True)
    mention_count: Mapped[int | None] = mapped_column(Integer, index=True, nullable=True)
    mention_rank: Mapped[int | None] = mapped_column(Integer, index=True, nullable=True)
    mention_share: Mapped[Decimal | None] = mapped_column(Numeric(10, 6), nullable=True)
    resource_category: Mapped[str | None] = mapped_column(String(255), index=True, nullable=True)
    resource_subcategory: Mapped[str | None] = mapped_column(String(255), index=True, nullable=True)
    resource_core_function: Mapped[str | None] = mapped_column(Text, nullable=True)
    resource_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    resource_keywords_raw: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    tags: Mapped[list["ResourceTag"]] = relationship(back_populates="resource", cascade="all, delete-orphan")
    entities: Mapped[list["ResourceEntity"]] = relationship(back_populates="resource", cascade="all, delete-orphan")
    similarities: Mapped[list["ResourceSimilarity"]] = relationship(
        back_populates="source_resource",
        cascade="all, delete-orphan",
        foreign_keys="ResourceSimilarity.source_resource_id",
    )
    raw_imports: Mapped[list["ResourceRawImport"]] = relationship(
        back_populates="resource", cascade="all, delete-orphan"
    )


class ResourceTag(Base):
    __tablename__ = "resource_tags"
    __table_args__ = (UniqueConstraint("resource_id", "tag_type", "tag_value"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    resource_id: Mapped[int] = mapped_column(ForeignKey("resources.id", ondelete="CASCADE"), index=True)
    tag_type: Mapped[str] = mapped_column(String(80), index=True)
    tag_value: Mapped[str] = mapped_column(String(255), index=True)
    source_field: Mapped[str | None] = mapped_column(String(120), nullable=True)
    sort_order: Mapped[int | None] = mapped_column(Integer, nullable=True)

    resource: Mapped[Resource] = relationship(back_populates="tags")


class ResourceEntity(Base):
    __tablename__ = "resource_entities"
    __table_args__ = (UniqueConstraint("resource_id", "entity_type", "entity_value"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    resource_id: Mapped[int] = mapped_column(ForeignKey("resources.id", ondelete="CASCADE"), index=True)
    entity_type: Mapped[str] = mapped_column(String(80), index=True)
    entity_value: Mapped[str] = mapped_column(String(255), index=True)
    source_field: Mapped[str | None] = mapped_column(String(120), nullable=True)

    resource: Mapped[Resource] = relationship(back_populates="entities")


class ResourceSimilarity(Base):
    __tablename__ = "resource_similarity"
    __table_args__ = (UniqueConstraint("source_resource_id", "target_resource_url", "rank_order"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_resource_id: Mapped[int] = mapped_column(ForeignKey("resources.id", ondelete="CASCADE"), index=True)
    target_resource_id: Mapped[int | None] = mapped_column(
        ForeignKey("resources.id", ondelete="SET NULL"), index=True, nullable=True
    )
    target_resource_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    similarity_score: Mapped[Decimal | None] = mapped_column(Numeric(8, 6), nullable=True)
    rank_order: Mapped[int | None] = mapped_column(Integer, nullable=True)
    source_method: Mapped[str | None] = mapped_column(String(120), nullable=True)

    source_resource: Mapped[Resource] = relationship(
        back_populates="similarities",
        foreign_keys=[source_resource_id],
    )


class ResourceRawImport(Base):
    __tablename__ = "resource_raw_import"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    resource_id: Mapped[int | None] = mapped_column(ForeignKey("resources.id", ondelete="CASCADE"), nullable=True)
    import_batch_id: Mapped[int | None] = mapped_column(ForeignKey("import_batches.id"), nullable=True)
    row_json: Mapped[dict] = mapped_column(JSON)
    parse_warnings: Mapped[list] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    resource: Mapped[Resource | None] = relationship(back_populates="raw_imports")


class ImportBatch(Base):
    __tablename__ = "import_batches"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    filename: Mapped[str] = mapped_column(Text)
    row_count: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(50), default="uploaded")
    error_summary: Mapped[list | dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
