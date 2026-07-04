/** Shared visual tokens for ClaimGuard dashboard surfaces. */

export const DASHBOARD_GRADIENT =
  "linear-gradient(145deg, #dbeafe 0%, #e0e7ff 28%, #d1fae5 58%, #fae8ff 100%)";

export const CARD_SX = {
  borderRadius: 3,
  boxShadow: "0 8px 32px rgba(15, 23, 42, 0.07)",
  border: "1px solid rgba(255, 255, 255, 0.85)",
  bgcolor: "#ffffff",
  overflow: "hidden",
};

export const CARD_HEADER_SX = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  mb: 2,
};

export const TEAL = "#0f766e";
export const TEAL_DARK = "#115e59";
export const TEAL_GRADIENT = "linear-gradient(135deg, #0f766e 0%, #134e4a 55%, #1e3a5f 100%)";

export const TIER_COLORS = {
  green: { main: "#16a34a", light: "#dcfce7", bar: "#22c55e" },
  amber: { main: "#d97706", light: "#fef3c7", bar: "#f59e0b" },
  red: { main: "#dc2626", light: "#fee2e2", bar: "#ef4444" },
};

export const TABLE_HEAD_SX = {
  "& th": {
    fontWeight: 700,
    color: "#64748b",
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    borderBottom: "2px solid #f1f5f9",
    py: 1.5,
  },
};

export const TABLE_ROW_SX = {
  "&:hover": { bgcolor: "#f8fafc" },
  "& td": { borderBottom: "1px solid #f1f5f9", py: 1.75 },
};
