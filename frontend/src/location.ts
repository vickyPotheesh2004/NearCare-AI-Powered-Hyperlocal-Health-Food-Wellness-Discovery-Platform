export type LocationReading = { latitude: number; longitude: number; accuracy: number; timestamp: number };

export function isValidReading(reading: LocationReading): boolean {
  return Number.isFinite(reading.latitude) && reading.latitude >= -90 && reading.latitude <= 90 && Number.isFinite(reading.longitude) && reading.longitude >= -180 && reading.longitude <= 180 && Number.isFinite(reading.accuracy) && reading.accuracy > 0;
}

export function accuracyLabel(accuracy: number | null): string {
  if (accuracy == null) return 'Accuracy unavailable';
  if (accuracy <= 32) return 'High accuracy';
  if (accuracy <= 100) return 'Approximate location';
  if (accuracy <= 500) return 'Low accuracy';
  return 'Very approximate location';
}

export function isBetterReading(current: LocationReading | null, next: LocationReading): boolean {
  return isValidReading(next) && (!current || next.accuracy < current.accuracy);
}

type AcquisitionOptions = { onReading: (reading: LocationReading) => void; onComplete: (reading: LocationReading | null) => void; onError: (message: string) => void; targetAccuracy?: number; maxDurationMs?: number };

export function startLocationAcquisition({ onReading, onComplete, onError, targetAccuracy = 32, maxDurationMs = 30000 }: AcquisitionOptions): () => void {
  let best: LocationReading | null = null;
  let watchId: number | null = null;
  let finished = false;
  let timer: number | null = null;
  const finish = () => { if (finished) return; finished = true; if (watchId != null) navigator.geolocation.clearWatch(watchId); if (timer != null) window.clearTimeout(timer); onComplete(best); };
  const consider = (position: GeolocationPosition) => {
    if (finished) return;
    const reading: LocationReading = { latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy, timestamp: position.timestamp };
    if (!isBetterReading(best, reading)) return;
    best = reading; onReading(reading);
    if (reading.accuracy <= targetAccuracy) finish();
  };
  const fail = (error: GeolocationPositionError) => { if (finished) return; if (error.code === 1 && !best) { finished = true; if (timer != null) window.clearTimeout(timer); if (watchId != null) navigator.geolocation.clearWatch(watchId); onError('Location permission was denied. Manual location is still available.'); } };
  const options: PositionOptions = { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 };
  watchId = navigator.geolocation.watchPosition(consider, fail, options);
  navigator.geolocation.getCurrentPosition(consider, fail, options);
  timer = window.setTimeout(finish, maxDurationMs);
  return () => { if (finished) return; finished = true; if (watchId != null) navigator.geolocation.clearWatch(watchId); if (timer != null) window.clearTimeout(timer); };
}
