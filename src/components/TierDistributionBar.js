import React from "react";
import { Box, Typography } from "@mui/material";
import { FormattedMessage } from "@openimis/fe-core";
import { TIER_COLORS } from "../dashboardTheme";

const TierDistributionBar = ({ green = 0, amber = 0, red = 0, total = 0 }) => {
  const safeTotal = total || green + amber + red || 1;
  const segments = [
    { key: "red", count: red, color: TIER_COLORS.red.bar, labelId: "claimguard.dashboard.red" },
    { key: "amber", count: amber, color: TIER_COLORS.amber.bar, labelId: "claimguard.dashboard.amber" },
    { key: "green", count: green, color: TIER_COLORS.green.bar, labelId: "claimguard.dashboard.green" },
  ];

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          height: 14,
          borderRadius: 99,
          overflow: "hidden",
          bgcolor: "#f1f5f9",
          mb: 2.5,
        }}
      >
        {segments.map((seg) => {
          const pct = (seg.count / safeTotal) * 100;
          if (pct <= 0) return null;
          return (
            <Box
              key={seg.key}
              sx={{
                width: `${pct}%`,
                bgcolor: seg.color,
                transition: "width 0.4s ease",
              }}
            />
          );
        })}
      </Box>
      <Box display="flex" flexWrap="wrap" gap={3}>
        {segments.map((seg) => (
          <Box key={seg.key} display="flex" alignItems="center" gap={1}>
            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: seg.color }} />
            <Typography variant="body2" sx={{ color: "#475569", fontWeight: 600 }}>
              <FormattedMessage module="claimguard" id={seg.labelId} />:{" "}
              <Box component="span" sx={{ color: "#0f172a", fontWeight: 800 }}>
                {seg.count}
              </Box>
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default TierDistributionBar;
