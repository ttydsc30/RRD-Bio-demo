from pathlib import Path

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.resource import ImportBatch, Resource, ResourceEntity, ResourceRawImport, ResourceSimilarity, ResourceTag
from app.services.parsers import ParsedResourceRow, load_csv_rows, parse_resource_row, read_csv_rows


def init_db(db: Session) -> None:
    from app.db.session import Base, engine

    Base.metadata.create_all(bind=engine)


def seed_from_path(db: Session, csv_path: str | Path) -> ImportBatch:
    rows = load_csv_rows(csv_path)
    return import_rows(db, rows, filename=Path(csv_path).name)


def import_uploaded_csv(db: Session, filename: str, file_bytes: bytes) -> ImportBatch:
    rows = read_csv_rows(file_bytes)
    return import_rows(db, rows, filename=filename)


def import_rows(db: Session, rows: list[dict[str, str]], filename: str) -> ImportBatch:
    batch = ImportBatch(filename=filename, row_count=len(rows), status="parsed", error_summary=[])
    db.add(batch)
    db.flush()

    warnings: list[str] = []
    for row in rows:
        parsed = parse_resource_row(row)
        resource = upsert_resource(db, parsed)
        persist_raw_import(db, batch.id, resource.id, parsed)
        warnings.extend(parsed.warnings)

    resolve_similarity_links(db)
    batch.status = "imported"
    batch.error_summary = warnings[:100]
    db.commit()
    db.refresh(batch)
    return batch


def upsert_resource(db: Session, parsed: ParsedResourceRow) -> Resource:
    resource = db.scalar(select(Resource).where(Resource.resource_url == parsed.normalized_row["resource_url"]))
    if resource is None:
        resource = Resource(**parsed.normalized_row)
        db.add(resource)
        db.flush()
    else:
        for key, value in parsed.normalized_row.items():
            setattr(resource, key, value)
        resource.tags.clear()
        resource.entities.clear()
        resource.similarities.clear()
        db.flush()

    for tag in parsed.tags:
        resource.tags.append(ResourceTag(**tag))
    for entity in parsed.entities:
        resource.entities.append(ResourceEntity(**entity))
    for similarity in parsed.similarities:
        resource.similarities.append(ResourceSimilarity(**similarity))

    db.flush()
    return resource


def persist_raw_import(db: Session, batch_id: int, resource_id: int, parsed: ParsedResourceRow) -> None:
    db.add(
        ResourceRawImport(
            resource_id=resource_id,
            import_batch_id=batch_id,
            row_json=parsed.raw_row,
            parse_warnings=parsed.warnings,
        )
    )
    db.flush()


def resolve_similarity_links(db: Session) -> None:
    resources = db.scalars(select(Resource)).all()
    by_url = {resource.resource_url: resource.id for resource in resources}
    for similarity in db.scalars(select(ResourceSimilarity)).all():
        if similarity.target_resource_url in by_url:
            similarity.target_resource_id = by_url[similarity.target_resource_url]
    db.flush()


def get_resource_or_404(db: Session, resource_id: int) -> Resource | None:
    return db.scalar(
        select(Resource)
        .options(
            selectinload(Resource.tags),
            selectinload(Resource.entities),
            selectinload(Resource.similarities),
            selectinload(Resource.raw_imports),
        )
        .where(Resource.id == resource_id)
    )


def build_resource_list_query(
    *,
    q: str | None = None,
    category: list[str] | None = None,
    subcategory: str | None = None,
    accessible: bool | None = None,
    resource_format: list[str] | None = None,
    content_type: str | None = None,
    discipline: list[str] | None = None,
    tag: str | None = None,
    entity_type: str | None = None,
    entity_value: str | None = None,
):
    query = select(Resource).distinct()

    if q:
        like_value = f"%{q.lower()}%"
        query = query.where(
            or_(
                func.lower(Resource.resource_url).like(like_value),
                func.lower(Resource.title).like(like_value),
                func.lower(Resource.resource_summary).like(like_value),
                func.lower(Resource.resource_core_function).like(like_value),
                Resource.tags.any(func.lower(ResourceTag.tag_value).like(like_value)),
                Resource.entities.any(func.lower(ResourceEntity.entity_value).like(like_value)),
            )
        )

    if category:
        query = query.where(Resource.resource_category.in_(category))
    if subcategory:
        query = query.where(Resource.resource_subcategory == subcategory)
    if accessible is not None:
        query = query.where(Resource.url_accessible == accessible)
    if resource_format:
        query = query.where(Resource.resource_format.in_(resource_format))
    if content_type:
        query = query.where(Resource.http_content_type == content_type)
    if discipline:
        query = query.where(
            Resource.tags.any(
                (ResourceTag.tag_type == "discipline") & ResourceTag.tag_value.in_(discipline)
            )
        )
    if tag:
        query = query.where(Resource.tags.any(ResourceTag.tag_value == tag))
    if entity_type or entity_value:
        filters = []
        if entity_type:
            filters.append(ResourceEntity.entity_type == entity_type)
        if entity_value:
            filters.append(ResourceEntity.entity_value == entity_value)
        condition = filters[0]
        for extra in filters[1:]:
            condition = condition & extra
        query = query.where(Resource.entities.any(condition))

    return query


def get_summary_stats(db: Session) -> dict[str, int]:
    total_resources = db.scalar(select(func.count(Resource.id))) or 0
    accessible_resources = db.scalar(select(func.count(Resource.id)).where(Resource.url_accessible.is_(True))) or 0
    category_count = db.scalar(select(func.count(func.distinct(Resource.resource_category)))) or 0
    discipline_count = (
        db.scalar(select(func.count(func.distinct(ResourceTag.tag_value))).where(ResourceTag.tag_type == "discipline")) or 0
    )
    return {
        "total_resources": total_resources,
        "accessible_resources": accessible_resources,
        "category_count": category_count,
        "discipline_count": discipline_count,
    }
