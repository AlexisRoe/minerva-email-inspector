import type { Severity } from "@/ipc/bindings";

export type FindingSeverity = Severity;

/** What a value means for the verdict. Colour never comes alone: the word stands beside it. */
export type Tone = FindingSeverity | "info" | "neutral";
