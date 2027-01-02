from app.schemas.api import Category
from app.services.intent import parse_intent


def test_pharmacy_radius_alias():
    intent = parse_intent("pharmacies within 2 km", None, None, False)
    assert intent.category == Category.pharmacy
    assert intent.radius_m == 2000


def test_query_category_and_radius_override_stale_controls():
    intent = parse_intent("clinics within 5 km", Category.pharmacy, 1000, False)
    assert intent.category == Category.clinic
    assert intent.radius_m == 5000


def test_query_category_overrides_stale_explicit_category():
    intent = parse_intent("pharmacies within 10 km", Category.hospital, 2000, False)
    assert intent.category == Category.pharmacy
    assert intent.radius_m == 10000


def test_conflicting_query_categories_are_rejected():
    intent = parse_intent("pharmacy hospitals near me", None, None, False)
    assert intent.unsupported_reason


def test_invalid_query_radius_is_rejected():
    intent = parse_intent("pharmacy within 500 metres", Category.clinic, None, False)
    assert intent.unsupported_reason


def test_kilometre_spelling_is_supported():
    intent = parse_intent("pharmacy within 1.5 kilometres", None, None, False)
    assert intent.radius_m == 1500


def test_medical_advice_is_not_supported():
    intent = parse_intent("what medicine should I take", None, None, False)
    assert intent.unsupported_reason


def test_organic_plural_is_supported():
    intent = parse_intent("organic stores within 2 km", None, None, False)
    assert intent.category == Category.organic_store
