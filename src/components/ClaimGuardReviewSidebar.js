import React from "react";
import { Box } from "@mui/material";
import ClaimGuardXaiPanel from "./ClaimGuardXaiPanel";

/**
 * Step 2 — fixed right-hand sidebar on the claim review page (split-screen interrogation).
 */
const ClaimGuardReviewSidebar = ({ edited, forReview }) => {
  if (!forReview || !edited?.id) return null;

  return (
    <Box
      sx={{
        position: { md: "fixed" },
        right: { md: 16 },
        top: { md: 88 },
        width: { xs: "100%", md: 380 },
        maxHeight: { md: "calc(100vh - 110px)" },
        overflow: { md: "auto" },
        zIndex: 5,
        mt: { xs: 2, md: 0 },
        mb: 2,
      }}
    >
      <ClaimGuardXaiPanel claim={edited} />
    </Box>
  );
};

export default ClaimGuardReviewSidebar;
