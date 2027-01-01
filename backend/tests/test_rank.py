from datetime import datetime

from app.services.hours import opening_status, parse_simple_weekly_hours
from app.services.rank import haversine_m


def test_haversine_same_point():
    assert haversine_m(12.0, 77.0, 12.0, 77.0) == 0


def test_weekly_hours_parse_and_open_boundary():
    hours = parse_simple_weekly_hours("Mo-Fr 09:00-17:00")
    assert hours is not None
    assert hours[0].intervals[0].open == "09:00"
    assert opening_status(hours, datetime(2027, 1, 4, 16, 59)) == "open"
    assert opening_status(hours, datetime(2027, 1, 4, 17, 0)) == "closed"
