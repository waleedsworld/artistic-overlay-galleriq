/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Responsibilities:
 *  - Assign a stable anonymous visitor id (persisted in localStorage).
 *  - Deterministically bucket that visitor into a variant per experiment,
 *    weighted by the variant weights, using a stable hash. The same visitor
 *    always sees the same variant, and a forced override can be supplied via
 *    the URL (e.g. `?ab_hero_cta=action`) which is handy for QA and previews.
 *  - Emit analytics events (assignment + custom conversions) through a
 *    pluggable sink. By default events are buffered and mirrored to
 *    `window.dataLayer` / a `CustomEvent`, so any analytics tool can consume
 *    them without this module taking a hard dependency on one.
 */

export interface ExperimentVariant<T = unknown> {
  /** Stable identifier for the variant, unique within an experiment. */
  id: string;
  /** Relative traffic weight. Defaults to 1 when omitted. */
  weight?: number;
  /** Optional payload returned alongside the variant id. */
  value?: T;
}

export interface ExperimentConfig<T = unknown> {
  /** Stable experiment identifier, unique across the app. */
  id: string;
  /** Human-readable description, useful for dashboards and debugging. */
  description?: string;
  /** Candidate variants. The first entry is treated as the control. */
  variants: ExperimentVariant<T>[];
}

export interface Assignment<T = unknown> {
  experimentId: string;
  variantId: string;
  value?: T;
  isControl: boolean;
}

export interface AnalyticsEvent {
  type: "ab_assignment" | "ab_event";
  experimentId?: string;
  variantId?: string;
  name?: string;
  visitorId: string;
  timestamp: number;
  props?: Record<string, unknown>;
}

export type AnalyticsSink = (event: AnalyticsEvent) => void;

const VISITOR_KEY = "ab.visitor";
const OVERRIDE_PREFIX = "ab_";
const ASSIGNMENT_PREFIX = "ab.assign.";

const hasWindow = typeof window !== "undefined";
const hasStorage = (() => {
  try {
    if (!hasWindow) return false;
    const k = "__ab_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
})();

/** Deterministic, well-distributed 32-bit string hash (FNV-1a variant). */
function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply, kept in unsigned range.
    h = Math.imul(h, 0x01000193);
  }
  // Fold to a stable unsigned integer.
  return h >>> 0;
}

function randomId(): string {
  try {
    if (hasWindow && window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }
  } catch {
    /* fall through to Math.random */
  }
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function readStorage(key: string): string | null {
  if (!hasStorage) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (!hasStorage) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage full or blocked — assignment still works in-memory */
  }
}

/** Returns a stable anonymous visitor id, creating one on first call. */
export function getVisitorId(): string {
  const existing = readStorage(VISITOR_KEY);
  if (existing) return existing;
  const fresh = randomId();
  writeStorage(VISITOR_KEY, fresh);
  return fresh;
}

/** Reads a forced variant override from the URL query string, if present. */
function readOverride(experimentId: string): string | null {
  if (!hasWindow) return null;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get(`${OVERRIDE_PREFIX}${experimentId}`);
  } catch {
    return null;
  }
}

const sinks = new Set<AnalyticsSink>();

/** Registers an analytics sink. Returns an unsubscribe function. */
export function registerAnalyticsSink(sink: AnalyticsSink): () => void {
  sinks.add(sink);
  return () => sinks.delete(sink);
}

function emit(event: AnalyticsEvent): void {
  sinks.forEach((sink) => {
    try {
      sink(event);
    } catch {
      /* a broken sink must never break the app */
    }
  });

  if (!hasWindow) return;
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    if (Array.isArray(w.dataLayer)) w.dataLayer.push(event);
    window.dispatchEvent(new CustomEvent("ab:event", { detail: event }));
  } catch {
    /* window bridge is best-effort */
  }
}

/** Weighted, deterministic selection driven by the visitor+experiment hash. */
function pickVariant<T>(
  experiment: ExperimentConfig<T>,
  visitorId: string,
): ExperimentVariant<T> {
  const variants = experiment.variants;
  const totalWeight = variants.reduce(
    (sum, v) => sum + Math.max(0, v.weight ?? 1),
    0,
  );
  if (totalWeight <= 0) return variants[0];

  const bucket = hashString(`${experiment.id}:${visitorId}`) / 0xffffffff;
  let cursor = bucket * totalWeight;
  for (const variant of variants) {
    cursor -= Math.max(0, variant.weight ?? 1);
    if (cursor < 0) return variant;
  }
  return variants[variants.length - 1];
}

/**
 * Resolves (and caches) the variant assignment for an experiment.
 *
 * Assignment order of precedence:
 *  1. URL override (`?ab_<experimentId>=<variantId>`)
 *  2. Previously persisted assignment for this visitor
 *  3. Fresh deterministic bucketing
 *
 * The first time a visitor is assigned, an `ab_assignment` analytics event is
 * emitted so exposure can be tracked.
 */
export function getAssignment<T = unknown>(
  experiment: ExperimentConfig<T>,
): Assignment<T> {
  const visitorId = getVisitorId();
  const control = experiment.variants[0];
  const byId = (id: string | null) =>
    id ? experiment.variants.find((v) => v.id === id) : undefined;

  const override = byId(readOverride(experiment.id));
  if (override) {
    return {
      experimentId: experiment.id,
      variantId: override.id,
      value: override.value,
      isControl: override.id === control.id,
    };
  }

  const storageKey = `${ASSIGNMENT_PREFIX}${experiment.id}`;
  const persisted = byId(readStorage(storageKey));
  if (persisted) {
    return {
      experimentId: experiment.id,
      variantId: persisted.id,
      value: persisted.value,
      isControl: persisted.id === control.id,
    };
  }

  const chosen = pickVariant(experiment, visitorId);
  writeStorage(storageKey, chosen.id);
  emit({
    type: "ab_assignment",
    experimentId: experiment.id,
    variantId: chosen.id,
    visitorId,
    timestamp: Date.now(),
  });

  return {
    experimentId: experiment.id,
    variantId: chosen.id,
    value: chosen.value,
    isControl: chosen.id === control.id,
  };
}

/**
 * Records a conversion / interaction event, optionally tied to an experiment.
 * Safe to call on every relevant user action — sinks decide what to persist.
 */
export function trackEvent(
  name: string,
  props?: Record<string, unknown> & { experimentId?: string; variantId?: string },
): void {
  const { experimentId, variantId, ...rest } = props ?? {};
  emit({
    type: "ab_event",
    name,
    experimentId,
    variantId,
    visitorId: getVisitorId(),
    timestamp: Date.now(),
    props: Object.keys(rest).length ? rest : undefined,
  });
}
