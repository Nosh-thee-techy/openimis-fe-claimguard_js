import React from "react";
import { Chip } from "@mui/material";
import { FormattedMessage } from "@openimis/fe-core";

const TIER_STYLES = {
  green: { bg: "#e8f5e9", color: "#2e7d32", border: "#a5d6a7" },
  amber: { bg: "#fff8e1", color: "#f57f17", border: "#ffe082" },
  red: { bg: "#ffebee", color: "#c62828", border: "#ef9a9a" },
};

/**
 * Coloured chip shown on the fraud dashboard and claim panels.
 */
const RiskBadge = ({ tier, score, size = "small" }) => {
  const style = TIER_STYLES[tier] || TIER_STYLES.green;
  const label =
    score !== undefined && score !== null ? (
      <FormattedMessage module="claimguard" id={`claimguard.tier.${tier}`} defaultMessage={tier} />
    ) : (
      tier
    );

  return (
    <Chip
      size={size}
      label={score !== undefined && score !== null ? `${score} — ${tier}` : label}
      sx={{
        backgroundColor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        fontWeight: 600,
      }}
    />
  );
};

export default RiskBadge;
