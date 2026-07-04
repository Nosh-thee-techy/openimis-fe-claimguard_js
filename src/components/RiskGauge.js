import React from "react";
import { Box, Typography } from "@mui/material";
import { normalizeTier } from "../tierUtils";

const TIER_COLORS = {
  green: "#2e7d32",
  amber: "#f57f17",
  red: "#c62828",
};

const TRACK_COLORS = {
  green: "#e8f5e9",
  amber: "#fff8e1",
  red: "#ffebee",
};

/** Radial progress wheel with full track + bold centre score. */
const RiskGauge = ({ score = 0, tier = "green", size = 128 }) => {
  const normalized = normalizeTier(tier, score);
  const color = TIER_COLORS[normalized] || TIER_COLORS.amber;
  const track = TRACK_COLORS[normalized] || "#f1f5f9";
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = circumference - (pct / 100) * circumference;

  return (
    <Box display="flex" flexDirection="column" alignItems="center" minWidth={size}>
      <Box position="relative" width={size} height={size}>
        <svg width={size} height={size} role="img" aria-label={`Risk score ${pct}%`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={track}
            strokeWidth={10}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <Box
          position="absolute"
          top={0}
          left={0}
          width={size}
          height={size}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Typography variant="h5" fontWeight={800} sx={{ color: "#334155", letterSpacing: "-0.02em" }}>
            {pct}%
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default RiskGauge;
