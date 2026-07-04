import { normalizeScore } from "./tierUtils";

function scoreReducer(
  state = { scores: [], score: null, fetching: false, submittingOverride: false, error: null },
  action,
) {
  switch (action.type) {
    case "CLAIMGUARD_SCORES_REQ":
      return { ...state, fetching: true, error: null };
    case "CLAIMGUARD_SCORES_RESP": {
      const scores = (action.payload?.data?.claimFraudScores || []).map(normalizeScore);
      return { ...state, fetching: false, scores, error: null };
    }
    case "CLAIMGUARD_SCORES_ERR":
      return { ...state, fetching: false, error: action.payload };
    case "CLAIMGUARD_SCORE_REQ":
      return { ...state, fetching: true };
    case "CLAIMGUARD_SCORE_RESP": {
      const score = normalizeScore(action.payload?.data?.claimFraudScore);
      return { ...state, fetching: false, score, error: null };
    }
    case "CLAIMGUARD_SCORE_ERR":
      return { ...state, fetching: false, error: action.payload };
    case "CLAIMGUARD_OVERRIDE_REQ":
      return { ...state, submittingOverride: true, error: null };
    case "CLAIMGUARD_OVERRIDE_RESP": {
      const updated = normalizeScore(action.payload?.data?.overrideClaimFraudScore?.fraudScore);
      return {
        ...state,
        submittingOverride: false,
        score: updated || state.score,
        scores: updated
          ? state.scores.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
          : state.scores,
        error: null,
      };
    }
    case "CLAIMGUARD_OVERRIDE_ERR":
      return { ...state, submittingOverride: false, error: action.payload };
    default:
      return state;
  }
}

export default scoreReducer;
