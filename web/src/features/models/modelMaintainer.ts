import type { ModelScope } from "@langfuse/shared";

export const modelMaintainerByScope = {
  LANGFUSE: "Melwatch",
  ORGANIZATION: "Organization",
  PROJECT: "Project",
} as const satisfies Record<ModelScope, string>;

export type ModelMaintainer = (typeof modelMaintainerByScope)[ModelScope];

export const modelMaintainerBadgeVariant = {
  Melwatch: "teal",
  Organization: "violet",
  Project: "blue",
} as const satisfies Record<ModelMaintainer, string>;
