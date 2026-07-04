import React from "react";
import { Chip } from "@mui/material";
import { FormattedMessage } from "@openimis/fe-core";
import { normalizeTier } from "../tierUtils";

const TIER_STYLES = {
  green: { bg: "#e8f5e9", color: "#2e7d32", border: "#a5d6a7", labelId: "claimguard.tierLabel.green" },
  amber: { bg: "#fff8e1", color: "#f57f17", border: "#ffe082", labelId: "claimguard.tierLabel.amber" },
  red: { bg: "#ffebee", color: "#c62828", border: "#ef9a9a", labelId: "claimguard.tierLabel.red" },
};

/**
 * Coloured chip shown on the fraud dashboard and claim panels.
 */
const RiskBadge = ({ tier, score, size = "small", showLabel = false }) => {
  const normalized = normalizeTier(tier, score);
  const style = TIER_STYLES[normalized] || TIER_STYLES.green;

  let label;
  if (showLabel && score != null) {
    label = (
      <>
        <FormattedMessage module="claimguard" id={style.labelId} /> ({score}%)
      </>
    );
  } else if (score != null) {
    label = `${score}% — ${tier}`;
  } else {
    label = <FormattedMessage module="claimguard" id={`claimguard.tier.${tier}`} defaultMessage={tier} />;
  }

  return (
    <Chip
      size={size}
      label={label}
      sx={{
        backgroundColor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: 0.3,
      }}
    />
  );
};

export default RiskBadge;
