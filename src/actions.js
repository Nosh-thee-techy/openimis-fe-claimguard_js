import { graphqlWithVariables } from "@openimis/fe-core";

const SCORE_FIELDS = `
  id
  riskScore
  riskTier
  badgeColour
  mlScore
  ruleScore
  decisionReason
  requiresReview
  triggeredRules
  isOverridden
  overrideReason
  claim {
    id
    uuid
    code
    claimed
    healthFacility { code name }
    insuree { lastName otherNames }
  }
`;

const SCORE_FIELDS_SINGLE = `
  id
  riskScore
  riskTier
  badgeColour
  mlScore
  ruleScore
  decisionReason
  requiresReview
  triggeredRules
  isOverridden
  overrideReason
`;

export function fetchClaimFraudScores(tier = null, limit = 200) {
  return graphqlWithVariables(
    `query ClaimFraudScores($tier: String, $limit: Int) {
      claimFraudScores(tier: $tier, limit: $limit) {
        ${SCORE_FIELDS}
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
        ${SCORE_FIELDS_SINGLE}
      }
    }`,
    { claimId },
    "CLAIMGUARD_SCORE",
  );
}

/**
 * Step 4 — log reviewer override via GraphQL for the training feedback loop.
 */
export function overrideClaimFraudScore(claimId, riskScore, reason) {
  return graphqlWithVariables(
    `mutation OverrideClaimFraudScore($claimId: Int!, $riskScore: Int!, $reason: String!) {
      overrideClaimFraudScore(claimId: $claimId, riskScore: $riskScore, reason: $reason) {
        fraudScore {
          ${SCORE_FIELDS_SINGLE}
        }
      }
    }`,
    { claimId, riskScore, reason },
    ["CLAIMGUARD_OVERRIDE_REQ", "CLAIMGUARD_OVERRIDE_RESP", "CLAIMGUARD_OVERRIDE_ERR"],
  );
}
