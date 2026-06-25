import csv
import hashlib
import io
import json
import re
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any
from urllib.parse import urlparse


REQUIRED_COLUMNS = {
    "resource_url",
    "url_accessible",
    "mention_count",
    "mention_rank",
    "resource_category",
    "resource_subcategory",
    "resource_core_function",
    "resource_summary",
}

TAG_FIELDS = {
    "resource_capability_tags": "capability",
    "resource_keywords": "keyword",
    "keyword_candidates": "keyword_candidate",
    "jdi_top5_disciplines": "discipline",
    "top10_mesh_terms": "mesh",
}

ENTITY_FIELDS = {
    "disease_entities": "disease",
    "gene_entities": "gene",
    "protein_entities": "protein",
    "pathway_entities": "pathway",
}


@dataclass
class ParsedResourceRow:
    raw_row: dict[str, Any]
    normalized_row: dict[str, Any]
    tags: list[dict[str, Any]] = field(default_factory=list)
    entities: list[dict[str, Any]] = field(default_factory=list)
    similarities: list[dict[str, Any]] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def read_csv_rows(file_bytes: bytes) -> list[dict[str, str]]:
    text = file_bytes.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    validate_columns(reader.fieldnames or [])
    return [{clean_key(key): clean_string(value) for key, value in row.items()} for row in reader]


def load_csv_rows(path: str | Path) -> list[dict[str, str]]:
    return read_csv_rows(Path(path).read_bytes())


def validate_columns(columns: list[str | None]) -> None:
    normalized = {clean_key(column or "") for column in columns if column}
    missing = sorted(REQUIRED_COLUMNS - normalized)
    if missing:
        raise ValueError(f"Missing required columns: {', '.join(missing)}")


def clean_key(value: str) -> str:
    return value.strip().replace("\ufeff", "")


def clean_string(value: Any) -> str:
    if value is None:
        return ""
    return str(value).replace("\r", "").strip()


def derive_title(resource_url: str, core_function: str | None = None) -> str:
    parsed = urlparse(resource_url)
    host = parsed.netloc.replace("www.", "")
    if host:
        return host
    return (core_function or "Untitled resource").strip()[:120]


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", value.lower()).strip("-")
    return slug[:120] or "resource"


def derive_slug(resource_url: str, title: str) -> str:
    parsed = urlparse(resource_url)
    slug_source = f"{parsed.netloc}{parsed.path}".strip("/") or title
    base = slugify(slug_source)
    suffix = hashlib.sha1(resource_url.encode("utf-8")).hexdigest()[:8]
    return f"{base[:111]}-{suffix}"


def parse_bool(value: str) -> bool | None:
    normalized = clean_string(value).lower()
    if normalized in {"true", "1", "yes"}:
        return True
    if normalized in {"false", "0", "no"}:
        return False
    return None


def parse_int(value: str) -> int | None:
    normalized = clean_string(value)
    if not normalized:
        return None
    try:
        return int(normalized)
    except ValueError:
        try:
            parsed = Decimal(normalized)
        except InvalidOperation:
            return None
        return int(parsed) if parsed == parsed.to_integral_value() else None


def parse_decimal(value: str) -> Decimal | None:
    normalized = clean_string(value)
    if not normalized:
        return None
    try:
        return Decimal(normalized)
    except InvalidOperation:
        return None


def dedupe_text(values: list[str]) -> list[str]:
    result: list[str] = []
    seen: set[str] = set()
    for value in values:
        normalized = clean_string(value)
        key = normalized.lower()
        if normalized and key not in seen:
            seen.add(key)
            result.append(normalized)
    return result


def parse_listish(value: str) -> list[str]:
    normalized = clean_string(value)
    if not normalized:
        return []
    if normalized.startswith("["):
        try:
            parsed = json.loads(normalized)
            if isinstance(parsed, list):
                return dedupe_text([clean_string(item) for item in parsed if clean_string(item)])
        except json.JSONDecodeError:
            pass
    parts = re.split(r"\s*[;|,]\s*", normalized)
    return dedupe_text([item for item in parts if item])


def parse_entity_json(value: str) -> tuple[dict[str, list[str]], list[str]]:
    normalized = clean_string(value)
    if not normalized:
        return {}, []
    warnings: list[str] = []
    try:
        parsed = json.loads(normalized)
    except json.JSONDecodeError:
        return {}, ["Malformed biomedical_entities_json"]

    result: dict[str, list[str]] = {}
    for key in ("diseases", "genes", "proteins", "pathways"):
        raw_items = parsed.get(key, [])
        values: list[str] = []
        if isinstance(raw_items, list):
            for item in raw_items:
                text = clean_string(item.get("name")) if isinstance(item, dict) else clean_string(item)
                if text:
                    values.append(text)
        else:
            warnings.append(f"Unexpected {key} payload in biomedical_entities_json")
        if values:
            singular = "disease" if key == "diseases" else key[:-1]
            result[singular] = dedupe_text(values)
    return result, warnings


def parse_similarities(row: dict[str, str]) -> tuple[list[dict[str, Any]], list[str]]:
    similarities: list[dict[str, Any]] = []
    warnings: list[str] = []
    json_value = row.get("similar_urls_topk_json", "")
    if json_value:
        try:
            parsed = json.loads(clean_string(json_value))
            if isinstance(parsed, list):
                for item in parsed:
                    if isinstance(item, dict):
                        url = clean_string(item.get("similar_url"))
                        if url:
                            similarities.append(
                                {
                                    "target_resource_url": url,
                                    "similarity_score": parse_decimal(str(item.get("similarity", ""))),
                                    "rank_order": parse_int(str(item.get("rank", ""))),
                                    "source_method": "imported_json",
                                }
                            )
        except json.JSONDecodeError:
            warnings.append("Malformed similar_urls_topk_json")
    if not similarities:
        for index in range(1, 6):
            url = clean_string(row.get(f"similar_url_{index}", ""))
            if url:
                similarities.append(
                    {
                        "target_resource_url": url,
                        "similarity_score": None,
                        "rank_order": index,
                        "source_method": "top5_columns",
                    }
                )
    unique: list[dict[str, Any]] = []
    seen: set[tuple[str, int | None]] = set()
    for item in similarities:
        key = (item["target_resource_url"], item.get("rank_order"))
        if key not in seen:
            seen.add(key)
            unique.append(item)
    return unique, warnings


def parse_resource_row(row: dict[str, str]) -> ParsedResourceRow:
    warnings: list[str] = []
    resource_url = clean_string(row.get("resource_url", ""))
    core_function = clean_string(row.get("resource_core_function", ""))
    title = derive_title(resource_url, core_function)
    normalized_row = {
        "resource_url": resource_url,
        "slug": derive_slug(resource_url, title),
        "title": title,
        "domain": urlparse(resource_url).netloc.replace("www.", "") or None,
        "http_content_type": clean_string(row.get("http_content_type", "")) or None,
        "resource_format": clean_string(row.get("resource_format", "")) or None,
        "url_accessible": parse_bool(row.get("url_accessible", "")),
        "mention_count": parse_int(row.get("mention_count", "")),
        "mention_rank": parse_int(row.get("mention_rank", "")),
        "mention_share": parse_decimal(row.get("mention_share", "")),
        "resource_category": clean_string(row.get("resource_category", "")) or None,
        "resource_subcategory": clean_string(row.get("resource_subcategory", "")) or None,
        "resource_core_function": core_function or None,
        "resource_summary": clean_string(row.get("resource_summary", "")) or None,
        "resource_keywords_raw": clean_string(row.get("resource_keywords", "")) or None,
    }

    tags: list[dict[str, Any]] = []
    for source_field, tag_type in TAG_FIELDS.items():
        for order, value in enumerate(parse_listish(row.get(source_field, "")), start=1):
            tags.append(
                {
                    "tag_type": tag_type,
                    "tag_value": value,
                    "source_field": source_field,
                    "sort_order": order,
                }
            )

    entities: list[dict[str, Any]] = []
    parsed_entity_json, entity_warnings = parse_entity_json(row.get("biomedical_entities_json", ""))
    warnings.extend(entity_warnings)
    for source_field, entity_type in ENTITY_FIELDS.items():
        values = parse_listish(row.get(source_field, ""))
        if parsed_entity_json.get(entity_type):
            values = dedupe_text(values + parsed_entity_json[entity_type])
        for value in values:
            entities.append(
                {
                    "entity_type": entity_type,
                    "entity_value": value,
                    "source_field": source_field,
                }
            )

    similarities, similarity_warnings = parse_similarities(row)
    warnings.extend(similarity_warnings)

    return ParsedResourceRow(
        raw_row=row,
        normalized_row=normalized_row,
        tags=tags,
        entities=entities,
        similarities=similarities,
        warnings=warnings,
    )
