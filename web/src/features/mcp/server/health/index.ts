import type { McpFeatureModule } from "../tools";
import { getHealthTool, handleGetHealth } from "./tools/getHealth";

export const healthFeature = {
  name: "health",
  description: "Check Melwatch health",
  tools: [
    {
      definition: getHealthTool,
      handler: handleGetHealth,
    },
  ],
} as const satisfies McpFeatureModule;
