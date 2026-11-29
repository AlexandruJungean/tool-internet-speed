export type MeasurementErrorKind =
  | "timeout"
  | "blocked"
  | "cap-check"
  | "rate-limited-daily"
  | "rate-limited-burst"
  | "expired"
  | "private"
  | "invalid";

export type SpeedTestPartial = {
  downloadMbps?: number;
  uploadMbps?: number;
  bytes?: number;
  uploadBytes?: number;
  elapsedSeconds?: number;
  uploadElapsedSeconds?: number;
  latencyMs?: number;
  jitterMs?: number | null;
  colo?: string;
  regionLabel?: string;
  testsRemainingToday?: number;
};

export class MeasurementError extends Error {
  readonly kind: MeasurementErrorKind;
  readonly retryAfterSec?: number;
  readonly partial?: SpeedTestPartial;

  constructor(
    kind: MeasurementErrorKind,
    message: string,
    retryAfterSec?: number,
    partial?: SpeedTestPartial,
  ) {
    super(message);
    this.name = "MeasurementError";
    this.kind = kind;
    this.retryAfterSec = retryAfterSec;
    this.partial = partial;
  }

  withPartial(partial: SpeedTestPartial): MeasurementError {
    return new MeasurementError(this.kind, this.message, this.retryAfterSec, {
      ...this.partial,
      ...partial,
    });
  }
}

export function errorCopy(kind: MeasurementErrorKind): string {
  switch (kind) {
    case "rate-limited-daily":
      return "Daily limit reached. Try again tomorrow.";
    case "rate-limited-burst":
      return "Too many tests. Wait a minute and try Start again.";
    case "timeout":
      return "The test timed out. Check your connection and try Start again.";
    case "blocked":
      return "The measurement host is blocked. Try again later.";
    case "cap-check":
      return "The test cap could not be checked. Try again later.";
    case "expired":
      return "The test session expired. Try Start again.";
    case "private":
      return "This tool is private. Enter a valid access key to run a test.";
    default:
      return "The test failed. Try Start again.";
  }
}

type ErrorBody = {
  error?: string;
  scope?: string;
};

export async function errorFromResponse(response: Response): Promise<MeasurementError> {
  let body: ErrorBody = {};
  try {
    body = (await response.json()) as ErrorBody;
  } catch {
    body = {};
  }

  const retryAfter = Number(response.headers.get("Retry-After") ?? "");
  const retry = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined;

  if (response.status === 429) {
    if (body.scope === "daily") {
      return new MeasurementError("rate-limited-daily", errorCopy("rate-limited-daily"), retry);
    }
    return new MeasurementError("rate-limited-burst", errorCopy("rate-limited-burst"), retry ?? 60);
  }
  if (response.status === 403 && body.error === "private") {
    return new MeasurementError("private", errorCopy("private"));
  }
  if (response.status === 401) {
    return new MeasurementError("expired", errorCopy("expired"));
  }
  if (response.status === 503) {
    return new MeasurementError("cap-check", errorCopy("cap-check"));
  }
  if (response.status === 0 || response.status >= 500) {
    return new MeasurementError("blocked", errorCopy("blocked"));
  }
  return new MeasurementError("invalid", errorCopy("invalid"));
}
