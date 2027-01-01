from app.schemas.api import Category
from app.services.intent import parse_intent


def test_pharmacy_radius_alias():
    intent = parse_intent("pharmacies within 2 km", None, None, False)
    assert intent.category == Category.pharmacy
    assert intent.radius_m == 2000


def test_explicit_controls_override_query():
    intent = parse_intent("clinics within 5 km", Category.pharmacy, 1000, False)
    assert intent.category == Category.pharmacy
    assert intent.radius_m == 1000


def test_medical_advice_is_not_supported():
    intent = parse_intent("what medicine should I take", None, None, False)
    assert intent.unsupported_reason


def test_organic_plural_is_supported():
    intent = parse_intent("organic stores within 2 km", None, None, False)
    assert intent.category == Category.organic_store
