import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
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

const StatusIcon = ({ flagged }) => (
  <Box
    sx={{
      width: 28,
      height: 28,
      borderRadius: 1.5,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      bgcolor: flagged ? "#fef3c7" : "#dcfce7",
      border: flagged ? "1px solid #fde68a" : "1px solid #bbf7d0",
    }}
  >
    {flagged ? (
      <CloseIcon sx={{ color: "#d97706", fontSize: 16 }} />
    ) : (
      <CheckIcon sx={{ color: "#16a34a", fontSize: 16 }} />
    )}
  </Box>
);

const TriggerRow = ({ flagged, label, detail }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "flex-start",
      gap: 1.5,
      p: 1.5,
      borderRadius: 2,
      bgcolor: flagged ? "#fffbeb" : "#f8fafc",
      border: flagged ? "1px solid #fde68a" : "1px solid #e2e8f0",
      transition: "transform 0.15s ease, box-shadow 0.15s ease",
      ...(flagged && {
        boxShadow: "0 2px 8px rgba(217, 119, 6, 0.12)",
      }),
    }}
  >
    <StatusIcon flagged={flagged} />
    <Box flex={1} minWidth={0}>
      <Typography
        variant="body2"
        fontWeight={flagged ? 700 : 500}
        sx={{ color: flagged ? "#92400e" : "#64748b", lineHeight: 1.4 }}
      >
        {label}
      </Typography>
      {detail && (
        <Typography variant="caption" sx={{ color: flagged ? "#b45309" : "#94a3b8", display: "block", mt: 0.35 }}>
          {detail}
        </Typography>
      )}
    </Box>
  </Box>
);

const TriggerChecklist = ({ triggeredRules = [], mlScore }) => {
  const triggered = Array.isArray(triggeredRules) ? triggeredRules : [];
  const byCode = Object.fromEntries(triggered.map((r) => [r.code, r]));
  const mlHigh = mlScore != null && mlScore >= 60;
  const flaggedCount = ALL_RULES.filter((r) => byCode[r.code]).length + (mlHigh ? 1 : 0);
  const totalCount = ALL_RULES.length + 1;

  return (
    <Box sx={{ mt: 2.5 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
        <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#0f172a" }}>
          <FormattedMessage module="claimguard" id="claimguard.panel.triggers" />
        </Typography>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            px: 1.25,
            py: 0.5,
            borderRadius: 99,
            bgcolor: flaggedCount > 0 ? "#fef3c7" : "#dcfce7",
            color: flaggedCount > 0 ? "#92400e" : "#166534",
          }}
        >
          {flaggedCount}/{totalCount}{" "}
          <FormattedMessage module="claimguard" id="claimguard.panel.triggersFlagged" />
        </Typography>
      </Box>
      <Grid container spacing={1}>
        {ALL_RULES.map((rule) => {
          const hit = byCode[rule.code];
          return (
            <Grid item xs={12} sm={6} key={rule.code}>
              <TriggerRow
                flagged={!!hit}
                label={<FormattedMessage module="claimguard" id={rule.labelKey} />}
                detail={hit ? hit.detail || hit.label : null}
              />
            </Grid>
          );
        })}
        <Grid item xs={12} sm={6}>
          <TriggerRow
            flagged={mlHigh}
            label={<FormattedMessage module="claimguard" id="claimguard.rule.ml_anomaly" />}
            detail={mlScore != null ? `${Math.round(mlScore)}% anomaly signal` : null}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default TriggerChecklist;
