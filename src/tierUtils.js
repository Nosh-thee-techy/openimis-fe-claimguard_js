/** Derive workflow tier from numeric score (matches backend tier_for_score). */
export function tierFromScore(score) {
  const s = Number(score);
  if (!Number.isFinite(s)) return null;
  if (s <= 30) return "green";
  if (s <= 70) return "amber";
  return "red";
}

/** Normalise API tier strings; score is authoritative when present. */
export function normalizeTier(tier, score) {
  const fromScore = tierFromScore(score);
  if (fromScore) return fromScore;

  if (!tier) return "green";
  const t = String(tier).toLowerCase();
  if (t === "green" || t.includes("auto-approve") || t.includes("auto_approve")) return "green";
  if (t === "amber" || t.includes("flag") || t.includes("review")) return "amber";
  if (t === "red" || t.includes("hold")) return "red";
  return "green";
}

export function parseTriggeredRules(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
  return [];
}

export function normalizeScore(raw) {
  if (!raw) return raw;
  const riskScore = raw.riskScore ?? raw.risk_score;
  const riskTier = normalizeTier(
    raw.riskTier ?? raw.risk_tier ?? raw.badgeColour ?? raw.badge_colour,
    riskScore,
  );
  return {
    ...raw,
    riskScore,
    riskTier,
    badgeColour: riskTier,
    triggeredRules: parseTriggeredRules(raw.triggeredRules ?? raw.triggered_rules),
  };
}
