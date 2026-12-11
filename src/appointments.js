/** Pure appointment validation. This module cannot persist or confirm a booking. */
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
function instant(value) {
  if (typeof value !== "string" || !UTC.test(value)) throw new Error("Use canonical UTC timestamps");
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
    throw new Error("Invalid timestamp");
  }
  return timestamp;
}

/** Half-open intervals: back-to-back appointments do not overlap. */
export function overlaps(left, right) {
  const a = instant(left.start), b = instant(left.end);
  const c = instant(right.start), d = instant(right.end);
  if (b <= a || d <= c) throw new Error("Invalid interval");
  return a < d && c < b;
}

/** Validate a UTC interval against a trusted, configured service duration. */
export function validateAppointment({ start, end, durationMinutes, now = Date.now(), maxDays = 30 }) {
  const a = instant(start), b = instant(end);
  if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 480) {
    throw new Error("Invalid service duration");
  }
  if (!Number.isFinite(now) || !Number.isInteger(maxDays) || maxDays < 1 || maxDays > 90) {
    throw new Error("Invalid booking window");
  }
  if (a <= now || b - a !== durationMinutes * 60000 || b > now + maxDays * 86400000) {
    throw new Error("Appointment outside allowed time or duration");
  }
  return Object.freeze({ start, end, durationMinutes });
}

/** Fail closed when availability is unknown. No durable reservation is made. */
export function assessAvailability(candidate, confirmedIntervals) {
  if (!Array.isArray(confirmedIntervals)) return { available: false, reason: "availability_unknown" };
  try {
    if (instant(candidate.end) <= instant(candidate.start)) throw new Error("Invalid interval");
    if (confirmedIntervals.some(existing => overlaps(candidate, existing))) {
      return { available: false, reason: "conflict" };
    }
    return { available: true, reason: "snapshot_only" };
  } catch {
    return { available: false, reason: "invalid_interval" };
  }
}
