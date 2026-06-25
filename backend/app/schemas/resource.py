from decimal import Decimal

from pydantic import BaseModel, Field


class ResourceListItem(BaseModel):
    id: int
    title: str
    resource_url: str
    domain: str | None = None
    resource_category: str | None = None
    resource_subcategory: str | None = None
    resource_core_function: str | None = None
    url_accessible: bool | None = None
    mention_count: int | None = None
    mention_rank: int | None = None
    tags: list[str] = Field(default_factory=list)


class ResourceListResponse(BaseModel):
    items: list[ResourceListItem]
    page: int
    page_size: int
    total: int


class SimilarResourceItem(BaseModel):
    resource_id: int | None = None
    resource_url: str
    title: str | None = None
    similarity_score: Decimal | None = None
    rank_order: int | None = None


class ResourceDetailResponse(BaseModel):
    id: int
    title: str
    resource_url: str
    domain: str | None = None
    http_content_type: str | None = None
    resource_format: str | None = None
    url_accessible: bool | None = None
    mention_count: int | None = None
    mention_rank: int | None = None
    mention_share: Decimal | None = None
    resource_category: str | None = None
    resource_subcategory: str | None = None
    resource_core_function: str | None = None
    resource_summary: str | None = None
    tags: dict[str, list[str]]
    entities: dict[str, list[str]]
    similar_resources: list[SimilarResourceItem]
    raw_metadata: dict | None = None


class SimilarResourcesResponse(BaseModel):
    resource_id: int
    items: list[SimilarResourceItem]


class FacetItem(BaseModel):
    value: str
    count: int


class SearchResponse(ResourceListResponse):
    facets: dict[str, list[FacetItem]] = Field(default_factory=dict)


class SummaryStatsResponse(BaseModel):
    total_resources: int
    accessible_resources: int
    category_count: int
    discipline_count: int


class FacetStatsResponse(BaseModel):
    type: str
    items: list[FacetItem]


class ImportResponse(BaseModel):
    import_batch_id: int
    status: str
    row_count: int
    warnings: list[str] = Field(default_factory=list)


class ImportStatusResponse(BaseModel):
    import_batch_id: int
    filename: str
    status: str
    row_count: int
    error_summary: list[str] | dict | None = None
