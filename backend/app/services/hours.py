import re
from datetime import datetime

from app.schemas.api import WeeklyHours, WeeklyInterval

DAY_INDEX = {name: index for index, name in enumerate(("Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"))}
TIME_RE = re.compile(r"^(\d{1,2}):(\d{2})$")


def _time(value: str) -> str | None:
    match = TIME_RE.match(value)
    if not match or int(match.group(1)) > 23 or int(match.group(2)) > 59:
        return None
    return f"{int(match.group(1)):02d}:{int(match.group(2)):02d}"


def parse_simple_weekly_hours(value: str | None) -> list[WeeklyHours] | None:
    """Parse only explicit OSM-style weekday ranges; unknown formats stay unknown."""
    if not value:
        return None
    result: dict[int, list[WeeklyInterval]] = {}
    for segment in (part.strip() for part in value.split(";")):
        match = re.match(r"^(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$", segment)
        if not match:
            continue
        start = _time(match.group(3))
        close = _time(match.group(4))
        if not start or not close:
            continue
        first = DAY_INDEX[match.group(1)]
        last = DAY_INDEX[match.group(2)] if match.group(2) else first
        day = first
        while True:
            result.setdefault(day, []).append(WeeklyInterval(open=start, close=close, spans_next_day=close <= start))
            if day == last:
                break
            day = (day + 1) % 7
    if not result:
        return None
    return [WeeklyHours(day=day, intervals=result.get(day, []), state="hours" if day in result else "unknown") for day in range(7)]


def opening_status(hours: list[WeeklyHours] | None, now: datetime) -> str:
    if not hours:
        return "unknown"
    day = (now.weekday() + 0) % 7
    current = now.strftime("%H:%M")
    for interval in hours[day].intervals:
        if interval.open <= current < interval.close or (interval.spans_next_day and current >= interval.open):
            return "open"
    return "closed"
