import { Badge } from "minerva-ui-lib/components/badge";
import type { ReactNode } from "react";
import type { Tone } from "@/lib/tone";

/** `verified` has no colour on purpose: a missed attack must not carry a green mark (ADR 0017). */
const VARIANT = {
  risk: "suspicious",
  caution: "warning",
  verified: "outline",
  info: "info",
  neutral: "outline",
} as const satisfies Record<Tone, string>;

type ToneBadgeProps = { tone: Tone; children: ReactNode };

/** A state in one to three words. Text from an email goes in as `UntrustedText`. */
export function ToneBadge({ tone, children }: ToneBadgeProps) {
  return <Badge variant={VARIANT[tone]}>{children}</Badge>;
}
