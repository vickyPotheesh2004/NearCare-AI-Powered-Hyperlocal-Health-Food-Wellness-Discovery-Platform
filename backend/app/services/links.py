from urllib.parse import quote_plus


def maps_links(name: str, address: str | None, provider_id: str | None, verified_id: bool) -> tuple[str, str, bool]:
    destination = address or name
    encoded = quote_plus(f"{name}, {destination}")
    if verified_id and provider_id:
        maps_url = f"https://www.google.com/maps/search/?api=1&query={encoded}&query_place_id={quote_plus(provider_id)}"
        directions_url = f"https://www.google.com/maps/dir/?api=1&destination={encoded}&destination_place_id={quote_plus(provider_id)}"
        return maps_url, directions_url, True
    maps_url = f"https://www.google.com/maps/search/?api=1&query={encoded}"
    directions_url = f"https://www.google.com/maps/dir/?api=1&destination={encoded}"
    return maps_url, directions_url, False
