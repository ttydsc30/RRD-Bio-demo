from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.api.resources import apply_sort
from app.db.session import get_db
from app.models.resource import Resource, ResourceTag
from app.schemas.resource import FacetItem, SearchResponse
from app.services.importer import build_resource_list_query

router = APIRouter(prefix="/search", tags=["search"])


@router.get("", response_model=SearchResponse)
def search_resources(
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
    facet: list[str] = Query(default=[]),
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

    facets: dict[str, list[FacetItem]] = {}
    if "category" in facet:
        rows = db.execute(
            select(Resource.resource_category, func.count(Resource.id))
            .group_by(Resource.resource_category)
            .order_by(func.count(Resource.id).desc())
            .limit(10)
        ).all()
        facets["category"] = [FacetItem(value=value or "Unknown", count=count) for value, count in rows]
    if "discipline" in facet:
        rows = db.execute(
            select(ResourceTag.tag_value, func.count(ResourceTag.id))
            .where(ResourceTag.tag_type == "discipline")
            .group_by(ResourceTag.tag_value)
            .order_by(func.count(ResourceTag.id).desc())
            .limit(10)
        ).all()
        facets["discipline"] = [FacetItem(value=value, count=count) for value, count in rows]

    return SearchResponse(
        items=[
            {
                "id": resource.id,
                "title": resource.title or resource.domain or resource.resource_url,
                "resource_url": resource.resource_url,
                "domain": resource.domain,
                "resource_category": resource.resource_category,
                "resource_subcategory": resource.resource_subcategory,
                "resource_core_function": resource.resource_core_function,
                "url_accessible": resource.url_accessible,
                "mention_count": resource.mention_count,
                "mention_rank": resource.mention_rank,
                "tags": [tag_item.tag_value for tag_item in resource.tags[:3]],
            }
            for resource in resources
        ],
        facets=facets,
        page=page,
        page_size=page_size,
        total=total,
    )
