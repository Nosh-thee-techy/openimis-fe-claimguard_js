import React from "react";
import { Box, Typography } from "@mui/material";

const TIER_COLORS = {
  green: "#2e7d32",
  amber: "#f57f17",
  red: "#c62828",
};

/**
 * Circular gauge showing the 0–100 fraud risk score.
 */
const RiskGauge = ({ score = 0, tier = "green", size = 120 }) => {
  const color = TIER_COLORS[tier] || TIER_COLORS.green;
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <Box display="flex" flexDirection="column" alignItems="center">
      <Box position="relative" width={size} height={size}>
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#eceff1"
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
          <Typography variant="h5" fontWeight={700} color={color}>
            {score}%
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default RiskGauge;
