import messages_en from "./translations/en.json";
import reducer from "./reducer";
import FraudDashboardPage from "./components/FraudDashboardPage";
import FraudSummaryBanner from "./components/FraudSummaryBanner";
import ClaimGuardPanel from "./components/ClaimGuardPanel";

const ROUTE_DASHBOARD = "claim/claimguard/dashboard";

const DEFAULT_CONFIG = {
  translations: [{ key: "en", messages: messages_en }],
  reducers: [{ key: "claimguard", reducer }],

  "claim.Searcher": [FraudSummaryBanner],
  "claim.MasterPanel": [ClaimGuardPanel],

  "core.Router": [
    {
      path: ROUTE_DASHBOARD,
      text: "claimguard.menu.dashboard",
      id: "claimguard.dashboard",
      component: FraudDashboardPage,
      icon: "Security",
    },
  ],

  "claim.MainMenu": [{ route: ROUTE_DASHBOARD }],

  refs: [{ key: "claimguard.route.dashboard", ref: ROUTE_DASHBOARD }],
};

export const ClaimGuardModule = (cfg) => ({ ...DEFAULT_CONFIG, ...cfg });
