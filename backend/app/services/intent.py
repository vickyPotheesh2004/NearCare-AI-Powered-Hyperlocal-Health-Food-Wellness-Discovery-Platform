import re
from dataclasses import dataclass

from app.schemas.api import Category


@dataclass(frozen=True)
class ParsedIntent:
    category: Category | None
    radius_m: int | None
    location_text: str | None
    open_now: bool
    qualifier: str | None
    unsupported_reason: str | None = None


ALIASES: tuple[tuple[str, Category], ...] = (
    ("diagnostic centre", Category.diagnostic_center),
    ("diagnostic center", Category.diagnostic_center),
    ("vegetarian restaurant", Category.vegetarian_restaurant),
    ("fresh produce", Category.fresh_produce),
    ("nutrition store", Category.nutrition_store),
    ("organic store", Category.organic_store),
    ("organic stores", Category.organic_store),
    ("organic shops", Category.organic_store),
    ("healthy food", Category.healthy_food),
    ("wellness", Category.wellness),
    ("pharmacy", Category.pharmacy),
    ("pharmacies", Category.pharmacy),
    ("chemist", Category.pharmacy),
    ("medical store", Category.pharmacy),
    ("clinic", Category.clinic),
    ("clinics", Category.clinic),
    ("hospital", Category.hospital),
    ("hospitals", Category.hospital),
)

RADIUS_RE = re.compile(r"\b(?:within|under|in|around)?\s*(\d+(?:\.\d+)?)\s*(km|kilometers?|kilometres?|m|meters?|metres?)\b", re.I)
LOCATION_RE = re.compile(r"\b(?:near|in|around)\s+(.+?)(?=\s+(?:within|under|open\s+now)\b|$)", re.I)


def parse_intent(query: str, explicit_category: Category | None, explicit_radius: int | None, explicit_open_now: bool) -> ParsedIntent:
    lowered = query.casefold()
    if any(term in lowered for term in ("what medicine", "which medicine", "diagnose me", "treatment for")):
        return ParsedIntent(None, explicit_radius, None, explicit_open_now, None, "NearCare finds businesses and does not provide medical advice.")

    matches = [(alias, candidate) for alias, candidate in ALIASES if re.search(rf"\b{re.escape(alias)}\b", lowered)]
    matched_categories = {candidate for _, candidate in matches}
    if len(matched_categories) > 1:
        return ParsedIntent(explicit_category, explicit_radius, None, explicit_open_now, None, "Your search names multiple categories. Please choose one.")
    category = next(iter(matched_categories), explicit_category)
    matched = matches[0][0] if matches else None

    radius = explicit_radius
    match = RADIUS_RE.search(query)
    if match:
        value = float(match.group(1))
        radius = round(value * (1000 if match.group(2).casefold().startswith(("k",)) else 1))
        if radius < 1000 or radius > 10000:
            return ParsedIntent(category, None, None, explicit_open_now, matched, "Choose a radius from 1 km to 10 km.")

    location_text = None
    location_match = LOCATION_RE.search(query)
    if location_match and "me" not in location_match.group(1).casefold():
        location_text = location_match.group(1).strip(" ,.")[:120]

    text_qualified_categories = {
        Category.healthy_food,
        Category.organic_store,
        Category.wellness,
        Category.fresh_produce,
        Category.nutrition_store,
        Category.vegetarian_restaurant,
    }
    qualifier = matched if category in text_qualified_categories else None
    return ParsedIntent(category, radius, location_text, explicit_open_now or "open now" in lowered, qualifier)
