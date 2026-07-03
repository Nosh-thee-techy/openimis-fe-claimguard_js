import React from "react";
import { Box, Typography } from "@mui/material";
import RiskBadge from "./RiskBadge";

/**
 * Table cell: colour-coded badge + one-line micro-explanation.
 */
const ClaimGuardStatusCell = ({ tier, score, reason }) => {
  if (!tier) return <Typography variant="body2">—</Typography>;

  return (
    <Box>
      <RiskBadge tier={tier} score={score} showLabel />
      {reason && (
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5, maxWidth: 280 }}>
          {reason}
        </Typography>
      )}
    </Box>
  );
};

export default ClaimGuardStatusCell;
