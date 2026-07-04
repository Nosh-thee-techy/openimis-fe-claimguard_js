import React from "react";
import ClaimGuardXaiPanel from "./ClaimGuardXaiPanel";

/** Visible at top of claim header — loads score via claim.uuid */
const ClaimGuardPanel = ({ claim }) => {
  if (!claim?.uuid) return null;
  return <ClaimGuardXaiPanel claim={claim} />;
};

export default ClaimGuardPanel;
