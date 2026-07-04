import React from "react";
import { GlobalStyles } from "@mui/material";

/**
 * Hides the openIMIS Activity Journal strip on the right so ClaimGuard panels
 * are not clipped during demos.
 */
const HideJournalDrawer = () => (
  <GlobalStyles
    styles={{
      ".MuiDrawer-anchorRight": { display: "none !important" },
      "main": { marginRight: "0 !important", maxWidth: "100% !important" },
    }}
  />
);

export default HideJournalDrawer;
