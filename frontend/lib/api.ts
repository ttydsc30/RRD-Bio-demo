import { FacetResponse, ListResponse, ResourceDetail, SearchResponse, SummaryStats } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

type QueryValue = string | number | boolean | readonly string[] | undefined | null;

export function toQueryString(params: Record<string, QueryValue>) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item) {
          query.append(key, item);
        }
      });
    } else if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  const result = query.toString();
  return result ? `?${result}` : "";
}

export function getSummaryStats() {
  return fetchJson<SummaryStats>("/stats/summary");
}

export function getFacet(type: string) {
  return fetchJson<FacetResponse>(`/stats/facets${toQueryString({ type })}`);
}

export function getResources(params: Record<string, QueryValue>) {
  return fetchJson<ListResponse>(`/resources${toQueryString(params)}`);
}

export function getSearch(params: Record<string, QueryValue>) {
  return fetchJson<SearchResponse>(`/search${toQueryString(params)}`);
}

export function getResource(id: string) {
  return fetchJson<ResourceDetail>(`/resources/${id}`);
}
