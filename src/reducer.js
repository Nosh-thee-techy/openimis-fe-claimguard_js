function scoreReducer(state = { scores: [], score: null, fetching: false, error: null }, action) {
  switch (action.type) {
    case "CLAIMGUARD_SCORES_REQ":
      return { ...state, fetching: true, error: null };
    case "CLAIMGUARD_SCORES_RESP": {
      const scores = action.payload?.data?.claimFraudScores || [];
      return { ...state, fetching: false, scores, error: null };
    }
    case "CLAIMGUARD_SCORES_ERR":
      return { ...state, fetching: false, error: action.payload };
    case "CLAIMGUARD_SCORE_REQ":
      return { ...state, fetching: true };
    case "CLAIMGUARD_SCORE_RESP": {
      const score = action.payload.data.claimFraudScore;
      return { ...state, fetching: false, score, error: null };
    }
    case "CLAIMGUARD_SCORE_ERR":
      return { ...state, fetching: false, error: action.payload };
    default:
      return state;
  }
}

export default scoreReducer;
