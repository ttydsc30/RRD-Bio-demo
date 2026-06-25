from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import asc, desc, func, select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models.resource import Resource, ResourceSimilarity
from app.schemas.resource import ResourceDetailResponse, ResourceListItem, ResourceListResponse, SimilarResourceItem, SimilarResourcesResponse
from app.services.importer import build_resource_list_query, get_resource_or_404

router = APIRouter(prefix="/resources", tags=["resources"])


def apply_sort(query, sort_by: str, sort_order: str):
    ordering = asc if sort_order == "asc" else desc
    if sort_by == "mention_count":
        return query.order_by(ordering(Resource.mention_count), Resource.id)
    if sort_by == "mention_rank":
        return query.order_by(ordering(Resource.mention_rank), Resource.id)
    if sort_by == "updated_at":
        return query.order_by(ordering(Resource.updated_at), Resource.id)
    return query.order_by(desc(Resource.mention_count), asc(Resource.mention_rank), Resource.id)


@router.get("", response_model=ResourceListResponse)
def list_resources(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    q: str | None = None,
    category: list[str] = Query(default_factory=list),
    subcategory: str | None = None,
    accessible: bool | None = None,
    resource_format: list[str] = Query(default_factory=list),
    content_type: str | None = None,
    discipline: list[str] = Query(default_factory=list),
    tag: str | None = None,
    entity_type: str | None = None,
    entity_value: str | None = None,
    sort_by: str = Query("relevance", pattern="^(relevance|mention_count|mention_rank|updated_at)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db),
):
    base_query = build_resource_list_query(
        q=q,
        category=category,
        subcategory=subcategory,
        accessible=accessible,
        resource_format=resource_format,
        content_type=content_type,
        discipline=discipline,
        tag=tag,
        entity_type=entity_type,
        entity_value=entity_value,
    )

    total = db.scalar(select(func.count()).select_from(base_query.subquery())) or 0
    resources = db.scalars(
        apply_sort(base_query, sort_by, sort_order)
        .options(selectinload(Resource.tags))
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    items = [
        ResourceListItem(
            id=resource.id,
            title=resource.title or resource.domain or resource.resource_url,
            resource_url=resource.resource_url,
            domain=resource.domain,
            resource_category=resource.resource_category,
            resource_subcategory=resource.resource_subcategory,
            resource_core_function=resource.resource_core_function,
            url_accessible=resource.url_accessible,
            mention_count=resource.mention_count,
            mention_rank=resource.mention_rank,
            tags=[tag_item.tag_value for tag_item in resource.tags[:3]],
        )
        for resource in resources
    ]
    return ResourceListResponse(items=items, page=page, page_size=page_size, total=total)


@router.get("/{resource_id}", response_model=ResourceDetailResponse)
def get_resource(resource_id: int, db: Session = Depends(get_db)):
    resource = get_resource_or_404(db, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    tags = defaultdict(list)
    for tag_item in sorted(resource.tags, key=lambda item: (item.tag_type, item.sort_order or 999, item.tag_value)):
        tags[tag_item.tag_type].append(tag_item.tag_value)

    entities = defaultdict(list)
    for entity_item in sorted(resource.entities, key=lambda item: (item.entity_type, item.entity_value)):
        entities[entity_item.entity_type].append(entity_item.entity_value)

    return ResourceDetailResponse(
        id=resource.id,
        title=resource.title or resource.domain or resource.resource_url,
        resource_url=resource.resource_url,
        domain=resource.domain,
        http_content_type=resource.http_content_type,
        resource_format=resource.resource_format,
        url_accessible=resource.url_accessible,
        mention_count=resource.mention_count,
        mention_rank=resource.mention_rank,
        mention_share=resource.mention_share,
        resource_category=resource.resource_category,
        resource_subcategory=resource.resource_subcategory,
        resource_core_function=resource.resource_core_function,
        resource_summary=resource.resource_summary,
        tags=dict(tags),
        entities=dict(entities),
        similar_resources=_load_similar_items(db, resource.id),
        raw_metadata=resource.raw_imports[-1].row_json if resource.raw_imports else None,
    )


@router.get("/{resource_id}/similar", response_model=SimilarResourcesResponse)
def get_similar_resources(resource_id: int, db: Session = Depends(get_db)):
    if not db.get(Resource, resource_id):
        raise HTTPException(status_code=404, detail="Resource not found")
    return SimilarResourcesResponse(resource_id=resource_id, items=_load_similar_items(db, resource_id))


def _load_similar_items(db: Session, resource_id: int) -> list[SimilarResourceItem]:
    similarities = db.scalars(
        select(ResourceSimilarity)
        .where(ResourceSimilarity.source_resource_id == resource_id)
        .order_by(asc(ResourceSimilarity.rank_order), desc(ResourceSimilarity.similarity_score))
    ).all()
    resource_ids = [item.target_resource_id for item in similarities if item.target_resource_id]
    linked = {}
    if resource_ids:
        linked = {item.id: item for item in db.scalars(select(Resource).where(Resource.id.in_(resource_ids))).all()}
    return [
        SimilarResourceItem(
            resource_id=item.target_resource_id,
            resource_url=item.target_resource_url or "",
            title=linked[item.target_resource_id].title if item.target_resource_id in linked else None,
            similarity_score=item.similarity_score,
            rank_order=item.rank_order,
        )
        for item in similarities
    ]
