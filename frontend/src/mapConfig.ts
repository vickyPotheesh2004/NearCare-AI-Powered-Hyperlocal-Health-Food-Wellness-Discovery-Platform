export function validMapStyleUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'maps.geoapify.com' && url.pathname.startsWith('/v1/styles/') && Boolean(url.searchParams.get('apiKey'));
  } catch {
    return false;
  }
}
