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
  claim { id uuid code }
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

/** Fetch score by claim UUID (review page only has uuid, not numeric id). */
export function fetchClaimFraudScore(claimUuid) {
  return graphqlWithVariables(
    `query ClaimFraudScore($claimUuid: String!) {
      claimFraudScore(claimUuid: $claimUuid) {
        ${SCORE_FIELDS_SINGLE}
      }
    }`,
    { claimUuid },
    "CLAIMGUARD_SCORE",
  );
}

export function overrideClaimFraudScore({ claimId, claimUuid, riskScore, reason }) {
  return graphqlWithVariables(
    `mutation OverrideClaimFraudScore($claimId: Int, $claimUuid: String, $riskScore: Int!, $reason: String!) {
      overrideClaimFraudScore(claimId: $claimId, claimUuid: $claimUuid, riskScore: $riskScore, reason: $reason) {
        fraudScore {
          ${SCORE_FIELDS_SINGLE}
        }
      }
    }`,
    { claimId: claimId || null, claimUuid: claimUuid || null, riskScore, reason },
    ["CLAIMGUARD_OVERRIDE_REQ", "CLAIMGUARD_OVERRIDE_RESP", "CLAIMGUARD_OVERRIDE_ERR"],
  );
}
