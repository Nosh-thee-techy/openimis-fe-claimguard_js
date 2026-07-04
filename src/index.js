import React from "react";
import { FormattedMessage } from "@openimis/fe-core";
import SecurityIcon from "@mui/icons-material/Security";
import messages_en from "./translations/en.json";
import reducer from "./reducer";
import FraudDashboardPage from "./components/FraudDashboardPage";
import FraudSummaryBanner from "./components/FraudSummaryBanner";
import HideJournalDrawer from "./components/HideJournalDrawer";
import ClaimGuardPanel from "./components/ClaimGuardPanel";
import ClaimGuardPriorityQueue from "./components/ClaimGuardPriorityQueue";

const ROUTE_DASHBOARD = "claim/claimguard/dashboard";

const DEFAULT_CONFIG = {
  translations: [{ key: "en", messages: messages_en }],
  reducers: [{ key: "claimguard", reducer }],

  "core.Boot": [HideJournalDrawer],

  "claim.Searcher": [FraudSummaryBanner, ClaimGuardPriorityQueue],
  "claim.MasterPanel": [ClaimGuardPanel],

  "core.Router": [
    {
      path: ROUTE_DASHBOARD,
      text: "menu.dashboard",
      id: "claimguard.dashboard",
      component: FraudDashboardPage,
      icon: "Security",
    },
  ],

  "claim.MainMenu": [
    {
      route: `/${ROUTE_DASHBOARD}`,
      id: "claimguard.dashboard",
      text: React.createElement(FormattedMessage, { module: "claimguard", id: "menu.dashboard" }),
      icon: React.createElement(SecurityIcon, { fontSize: "small" }),
    },
  ],

  refs: [{ key: "claimguard.route.dashboard", ref: ROUTE_DASHBOARD }],
};

export const ClaimGuardModule = (cfg) => ({ ...DEFAULT_CONFIG, ...cfg });
