import { useCallback, useMemo } from "react";
import {
  getAssignment,
  trackEvent,
  type Assignment,
  type ExperimentConfig,
} from "@/lib/ab-testing";

export interface UseExperimentResult<T> {
  /** The assigned variant id for the current visitor. */
  variant: string;
  /** The optional payload attached to the assigned variant. */
  value?: T;
  /** True when the visitor is on the control (first) variant. */
  isControl: boolean;
  /** Full assignment record, useful for logging. */
  assignment: Assignment<T>;
  /**
   * Records a conversion tied to this experiment/variant. Extra props are
   * forwarded to the analytics sinks.
   */
  track: (name: string, props?: Record<string, unknown>) => void;
}

/**
 * React binding for the A/B testing harness.
 *
 * Assignment is deterministic and computed once per mount (memoised on the
 * experiment id), so a component never flickers between variants across
 * re-renders. Exposure is tracked lazily by `getAssignment` the first time a
 * visitor is bucketed.
 *
 * @example
 * const { variant, track } = useExperiment(heroCtaExperiment);
 * // ...
 * <Button onClick={() => track("cta_click")}>
 *   {variant === "action" ? "Start Creating" : "Submit Your Artwork"}
 * </Button>
 */
export function useExperiment<T = unknown>(
  experiment: ExperimentConfig<T>,
): UseExperimentResult<T> {
  // Assignment is stable for a given experiment id; recomputing only when the
  // id changes avoids re-bucketing on unrelated re-renders.
  const assignment = useMemo(
    () => getAssignment(experiment),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [experiment.id],
  );

  const track = useCallback(
    (name: string, props?: Record<string, unknown>) => {
      trackEvent(name, {
        ...props,
        experimentId: assignment.experimentId,
        variantId: assignment.variantId,
      });
    },
    [assignment.experimentId, assignment.variantId],
  );

  return {
    variant: assignment.variantId,
    value: assignment.value,
    isControl: assignment.isControl,
    assignment,
    track,
  };
}
