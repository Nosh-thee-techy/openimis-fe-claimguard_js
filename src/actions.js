import { graphqlWithVariables } from "@openimis/fe-core";

/**
 * Fetch ClaimGuard fraud scores via GraphQL (backend claimguard.schema).
 */
export function fetchClaimFraudScores(tier = null, limit = 200) {
  return graphqlWithVariables(
    `query ClaimFraudScores($tier: String, $limit: Int) {
      claimFraudScores(tier: $tier, limit: $limit) {
        id
        riskScore
        riskTier
        badgeColour
        mlScore
        ruleScore
        decisionReason
        requiresReview
        triggeredRules
        claim { id uuid code }
      }
    }`,
    { tier, limit },
    "CLAIMGUARD_SCORES",
  );
}

export function fetchClaimFraudScore(claimId) {
  return graphqlWithVariables(
    `query ClaimFraudScore($claimId: Int!) {
      claimFraudScore(claimId: $claimId) {
        id
        riskScore
        riskTier
        badgeColour
        mlScore
        ruleScore
        decisionReason
        requiresReview
        triggeredRules
      }
    }`,
    { claimId },
    "CLAIMGUARD_SCORE",
  );
}
