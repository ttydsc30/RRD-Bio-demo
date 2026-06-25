export type ResourceListItem = {
  id: number;
  title: string;
  resource_url: string;
  domain?: string | null;
  resource_category?: string | null;
  resource_subcategory?: string | null;
  resource_core_function?: string | null;
  url_accessible?: boolean | null;
  mention_count?: number | null;
  mention_rank?: number | null;
  tags: string[];
};

export type ListResponse = {
  items: ResourceListItem[];
  page: number;
  page_size: number;
  total: number;
};

export type SimilarResource = {
  resource_id?: number | null;
  resource_url: string;
  title?: string | null;
  similarity_score?: string | number | null;
  rank_order?: number | null;
};

export type ResourceDetail = {
  id: number;
  title: string;
  resource_url: string;
  domain?: string | null;
  http_content_type?: string | null;
  resource_format?: string | null;
  url_accessible?: boolean | null;
  mention_count?: number | null;
  mention_rank?: number | null;
  mention_share?: string | number | null;
  resource_category?: string | null;
  resource_subcategory?: string | null;
  resource_core_function?: string | null;
  resource_summary?: string | null;
  tags: Record<string, string[]>;
  entities: Record<string, string[]>;
  similar_resources: SimilarResource[];
  raw_metadata?: Record<string, unknown> | null;
};

export type SummaryStats = {
  total_resources: number;
  accessible_resources: number;
  category_count: number;
  discipline_count: number;
};

export type FacetItem = {
  value: string;
  count: number;
};

export type FacetResponse = {
  type: string;
  items: FacetItem[];
};

export type SearchResponse = ListResponse & {
  facets: Record<string, FacetItem[]>;
};
