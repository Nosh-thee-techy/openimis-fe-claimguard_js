import React from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";
import { CARD_SX } from "../dashboardTheme";

const DashboardMetricCard = ({ icon, iconBg, label, value, loading }) => (
  <Card sx={{ ...CARD_SX, height: "100%" }}>
    <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
      <Box display="flex" alignItems="center" gap={2}>
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: 2.5,
            bgcolor: iconBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <Box minWidth={0}>
          <Typography
            variant="caption"
            sx={{ color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}
          >
            {label}
          </Typography>
          <Typography variant="h4" fontWeight={800} sx={{ color: "#0f172a", lineHeight: 1.2, mt: 0.25 }}>
            {loading ? "…" : value}
          </Typography>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default DashboardMetricCard;
