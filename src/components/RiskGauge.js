import React from "react";
import { Box, Typography } from "@mui/material";
import { normalizeTier } from "../tierUtils";
import { TIER_COLORS } from "../dashboardTheme";

/** Radial progress wheel with tier-coloured arc and score. */
const RiskGauge = ({ score = 0, tier = "green", size = 140 }) => {
  const normalized = normalizeTier(tier, score);
  const colors = TIER_COLORS[normalized] || TIER_COLORS.amber;
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = circumference - (pct / 100) * circumference;

  return (
    <Box display="flex" flexDirection="column" alignItems="center" minWidth={size}>
      <Box
        position="relative"
        width={size}
        height={size}
        sx={{
          filter: "drop-shadow(0 4px 12px rgba(15, 23, 42, 0.08))",
        }}
      >
        <svg width={size} height={size} role="img" aria-label={`Risk score ${pct}%`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={12}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colors.bar}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <Box
          position="absolute"
          top={0}
          left={0}
          width={size}
          height={size}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
        >
          <Typography variant="h4" fontWeight={800} sx={{ color: colors.main, letterSpacing: "-0.03em", lineHeight: 1 }}>
            {pct}%
          </Typography>
          <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600, mt: 0.25, textTransform: "uppercase" }}>
            risk
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default RiskGauge;
