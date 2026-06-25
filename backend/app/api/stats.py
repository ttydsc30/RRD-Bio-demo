from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.resource import Resource, ResourceEntity, ResourceTag
from app.schemas.resource import FacetItem, FacetStatsResponse, SummaryStatsResponse
from app.services.importer import get_summary_stats

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/summary", response_model=SummaryStatsResponse)
def summary_stats(db: Session = Depends(get_db)):
    return SummaryStatsResponse(**get_summary_stats(db))


@router.get("/facets", response_model=FacetStatsResponse)
def facet_stats(
    type: str = Query(..., pattern="^(category|discipline|mesh|tag|entity_type|format|content_type)$"),
    db: Session = Depends(get_db),
):
    if type == "category":
        rows = db.execute(
            select(Resource.resource_category, func.count(Resource.id))
            .group_by(Resource.resource_category)
            .order_by(func.count(Resource.id).desc())
        ).all()
    elif type == "format":
        rows = db.execute(
            select(Resource.resource_format, func.count(Resource.id))
            .group_by(Resource.resource_format)
            .order_by(func.count(Resource.id).desc())
        ).all()
    elif type == "content_type":
        rows = db.execute(
            select(Resource.http_content_type, func.count(Resource.id))
            .group_by(Resource.http_content_type)
            .order_by(func.count(Resource.id).desc())
        ).all()
    elif type == "entity_type":
        rows = db.execute(
            select(ResourceEntity.entity_type, func.count(ResourceEntity.id))
            .group_by(ResourceEntity.entity_type)
            .order_by(func.count(ResourceEntity.id).desc())
        ).all()
    elif type in {"discipline", "mesh"}:
        rows = db.execute(
            select(ResourceTag.tag_value, func.count(ResourceTag.id))
            .where(ResourceTag.tag_type == type)
            .group_by(ResourceTag.tag_value)
            .order_by(func.count(ResourceTag.id).desc())
        ).all()
    else:
        rows = db.execute(
            select(ResourceTag.tag_value, func.count(ResourceTag.id))
            .where(ResourceTag.tag_type.in_(["capability", "keyword", "keyword_candidate"]))
            .group_by(ResourceTag.tag_value)
            .order_by(func.count(ResourceTag.id).desc())
        ).all()

    return FacetStatsResponse(
        type=type,
        items=[FacetItem(value=value or "Unknown", count=count) for value, count in rows[:20]],
    )
