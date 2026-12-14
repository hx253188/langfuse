import {
  type MonitorThresholdOperator,
  type MonitorView,
  type MonitorWindow,
} from "@langfuse/shared/monitors";

/** windowLabels maps each MonitorWindow enum value to a human label. */
export const windowLabels: Record<MonitorWindow, string> = {
  "5m": "5 minutes",
  "10m": "10 minutes",
  "15m": "15 minutes",
  "30m": "30 minutes",
  "1h": "1 hour",
  "2h": "2 hours",
  "4h": "4 hours",
  "1d": "1 day",
  "2d": "2 days",
  "1w": "1 week",
};

/** windowLabelKeys maps each MonitorWindow to its monitors-namespace catalog key. */
export const windowLabelKeys = {
  "5m": "window5m",
  "10m": "window10m",
  "15m": "window15m",
  "30m": "window30m",
  "1h": "window1h",
  "2h": "window2h",
  "4h": "window4h",
  "1d": "window1d",
  "2d": "window2d",
  "1w": "window1w",
} as const satisfies Record<MonitorWindow, string>;

/** operatorLabels maps each MonitorThresholdOperator to a natural-language label. */
export const operatorLabels: Record<MonitorThresholdOperator, string> = {
  GT: "above",
  GTE: "above or equal to",
  LT: "below",
  LTE: "below or equal to",
  EQ: "equal to",
  NEQ: "not equal to",
};

/** operatorLabelKeys maps each MonitorThresholdOperator to its monitors-namespace catalog key. */
export const operatorLabelKeys = {
  GT: "operatorAbove",
  GTE: "operatorAboveOrEqual",
  LT: "operatorBelow",
  LTE: "operatorBelowOrEqual",
  EQ: "operatorEqualTo",
  NEQ: "operatorNotEqualTo",
} as const satisfies Record<MonitorThresholdOperator, string>;

/** operatorSymbol maps each MonitorThresholdOperator to a single math glyph. */
export const operatorSymbol: Record<MonitorThresholdOperator, string> = {
  GT: ">",
  GTE: "≥",
  LT: "<",
  LTE: "≤",
  EQ: "=",
  NEQ: "≠",
};

/** viewLabels maps each MonitorView to a human label. */
export const viewLabels: Record<MonitorView, string> = {
  observations: "Observations",
  "scores-numeric": "Scores (numeric)",
  "scores-boolean": "Scores (boolean)",
  "scores-categorical": "Scores (categorical)",
  "billable-units": "Billable units",
};

/** viewLabelKeys maps each MonitorView to its monitors-namespace catalog key. */
export const viewLabelKeys = {
  observations: "viewObservations",
  "scores-numeric": "viewScoresNumeric",
  "scores-boolean": "viewScoresBoolean",
  "scores-categorical": "viewScoresCategorical",
  "billable-units": "viewBillableUnits",
} as const satisfies Record<MonitorView, string>;
