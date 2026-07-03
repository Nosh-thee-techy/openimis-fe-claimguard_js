import React from "react";
import { Box, Typography } from "@mui/material";
import { FormattedMessage } from "@openimis/fe-core";

const ALL_RULES = [
  { code: "DUPLICATE_BILLING", labelKey: "claimguard.rule.duplicate_billing" },
  { code: "UPCODING", labelKey: "claimguard.rule.upcoding" },
  { code: "GHOST_PATIENT", labelKey: "claimguard.rule.ghost_patient" },
  { code: "HIGH_VALUE", labelKey: "claimguard.rule.high_value" },
  { code: "FACILITY_SPIKE", labelKey: "claimguard.rule.facility_spike" },
  { code: "IMPOSSIBLE_COMBO", labelKey: "claimguard.rule.impossible_combo" },
  { code: "LATE_SUBMISSION", labelKey: "claimguard.rule.late_submission" },
];

/**
 * XAI trigger checklist — fired rules show ❌, clear rules show ✅.
 */
const TriggerChecklist = ({ triggeredRules = [], mlScore }) => {
  const triggered = Array.isArray(triggeredRules) ? triggeredRules : [];
  const byCode = Object.fromEntries(triggered.map((r) => [r.code, r]));

  const mlHigh = mlScore != null && mlScore >= 60;

  return (
    <Box sx={{ mt: 1 }}>
      <Typography variant="subtitle2" gutterBottom>
        <FormattedMessage module="claimguard" id="claimguard.panel.triggers" />
      </Typography>
      {ALL_RULES.map((rule) => {
        const hit = byCode[rule.code];
        return (
          <Typography key={rule.code} variant="body2" sx={{ py: 0.3 }}>
            {hit ? "❌" : "✅"}{" "}
            <FormattedMessage module="claimguard" id={rule.labelKey} />
            {hit ? ` — ${hit.detail || hit.label}` : ""}
          </Typography>
        );
      })}
      <Typography variant="body2" sx={{ py: 0.3 }}>
        {mlHigh ? "❌" : "✅"}{" "}
        <FormattedMessage module="claimguard" id="claimguard.rule.ml_anomaly" />
        {mlScore != null ? ` (${Math.round(mlScore)}%)` : ""}
      </Typography>
    </Box>
  );
};

export default TriggerChecklist;
