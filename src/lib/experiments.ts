import type { ExperimentConfig } from "@/lib/ab-testing";

/**
 * Central registry of active experiments.
 *
 * Keeping definitions in one place makes it easy to audit what is running,
 * hand ids off to an analytics dashboard, and force variants during QA via
 * `?ab_<id>=<variant>` in the URL.
 */

/** Hero call-to-action copy test on the landing page. */
export const heroCtaExperiment: ExperimentConfig<{ label: string }> = {
  id: "hero_cta",
  description: "Landing hero primary CTA wording",
  variants: [
    { id: "control", value: { label: "Submit Your Artwork" } },
    { id: "action", value: { label: "Start Creating" } },
    { id: "showcase", value: { label: "Showcase Your Art" } },
  ],
};
