import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import PsychologyOutlinedIcon from "@mui/icons-material/PsychologyOutlined";
import { FormattedMessage } from "@openimis/fe-core";
import { CARD_SX, TEAL, TIER_COLORS } from "../dashboardTheme";
import { normalizeTier } from "../tierUtils";

const MiniScoreCard = ({ icon, iconBg, label, value, accent }) => (
  <Box
    sx={{
      ...CARD_SX,
      p: 2,
      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
      height: "100%",
    }}
  >
    <Box display="flex" alignItems="center" gap={1.5}>
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          bgcolor: iconBg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: "uppercase" }}>
          {label}
        </Typography>
        <Typography variant="h5" fontWeight={800} sx={{ color: accent, lineHeight: 1.2 }}>
          {value != null ? `${Math.round(value)}%` : "—"}
        </Typography>
      </Box>
    </Box>
  </Box>
);

/** Side-by-side rule vs ML score breakdown. */
const ScoreBreakdown = ({ ruleScore, mlScore, tier, riskScore }) => {
  const colors = TIER_COLORS[normalizeTier(tier, riskScore)] || TIER_COLORS.amber;

  return (
    <Grid container spacing={1.5} sx={{ mt: 2 }}>
      <Grid item xs={6}>
        <MiniScoreCard
          icon={<GavelOutlinedIcon sx={{ color: TEAL, fontSize: 22 }} />}
          iconBg="#ccfbf1"
          label={<FormattedMessage module="claimguard" id="claimguard.panel.ruleScore" />}
          value={ruleScore}
          accent={TEAL}
        />
      </Grid>
      <Grid item xs={6}>
        <MiniScoreCard
          icon={<PsychologyOutlinedIcon sx={{ color: "#9333ea", fontSize: 22 }} />}
          iconBg="#f3e8ff"
          label={<FormattedMessage module="claimguard" id="claimguard.panel.mlScore" />}
          value={mlScore}
          accent="#9333ea"
        />
      </Grid>
      <Grid item xs={12}>
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderRadius: 2,
            bgcolor: colors.light,
            border: `1px solid ${colors.main}22`,
          }}
        >
          <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>
            <FormattedMessage module="claimguard" id="claimguard.panel.combined" />
          </Typography>
          <Typography variant="body2" fontWeight={700} sx={{ color: colors.main }}>
            <FormattedMessage
              module="claimguard"
              id="claimguard.panel.combinedHint"
              values={{ score: riskScore ?? 0 }}
            />
          </Typography>
        </Box>
      </Grid>
    </Grid>
  );
};

export default ScoreBreakdown;
