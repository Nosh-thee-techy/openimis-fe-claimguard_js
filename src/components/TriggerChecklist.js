import React from "react";
import { Box, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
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

const rowSx = (flagged) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: 1.5,
  px: 1.5,
  py: 1.25,
  mb: 0.75,
  borderRadius: 1,
  bgcolor: flagged ? "#fff7ed" : "#f8fafc",
  border: flagged ? "1px solid #fed7aa" : "1px solid #e2e8f0",
});

const TriggerRow = ({ flagged, label, detail }) => (
  <Box sx={rowSx(flagged)}>
    <Box sx={{ width: 28, pt: 0.25, flexShrink: 0 }}>
      {flagged ? (
        <WarningAmberIcon sx={{ color: "#ea580c", fontSize: 22 }} />
      ) : (
        <CheckCircleOutlineIcon sx={{ color: "#86efac", fontSize: 22 }} />
      )}
    </Box>
    <Box flex={1}>
      <Typography
        variant="body2"
        fontWeight={flagged ? 700 : 500}
        sx={{ color: flagged ? "#9a3412" : "#64748b" }}
      >
        {label}
      </Typography>
      {detail && (
        <Typography variant="caption" sx={{ color: flagged ? "#c2410c" : "#94a3b8", display: "block", mt: 0.25 }}>
          {detail}
        </Typography>
      )}
    </Box>
  </Box>
);

/** High-signal trigger grid — flagged rows use alert tint + warning icon. */
const TriggerChecklist = ({ triggeredRules = [], mlScore }) => {
  const triggered = Array.isArray(triggeredRules) ? triggeredRules : [];
  const byCode = Object.fromEntries(triggered.map((r) => [r.code, r]));
  const mlHigh = mlScore != null && mlScore >= 60;

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#334155", mb: 1 }}>
        <FormattedMessage module="claimguard" id="claimguard.panel.triggers" />
      </Typography>
      {ALL_RULES.map((rule) => {
        const hit = byCode[rule.code];
        return (
          <TriggerRow
            key={rule.code}
            flagged={!!hit}
            label={<FormattedMessage module="claimguard" id={rule.labelKey} />}
            detail={hit ? hit.detail || hit.label : null}
          />
        );
      })}
      <TriggerRow
        flagged={mlHigh}
        label={<FormattedMessage module="claimguard" id="claimguard.rule.ml_anomaly" />}
        detail={mlScore != null ? `${Math.round(mlScore)}% anomaly signal` : null}
      />
    </Box>
  );
};

export default TriggerChecklist;
