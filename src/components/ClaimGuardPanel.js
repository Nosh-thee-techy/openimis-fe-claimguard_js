import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { Paper, Typography } from "@mui/material";
import { FormattedMessage } from "@openimis/fe-core";
import { fetchClaimFraudScore } from "../actions";
import RiskBadge from "./RiskBadge";

/**
 * Panel on the single-claim review screen showing fraud score details.
 */
class ClaimGuardPanel extends Component {
  componentDidMount() {
    this.loadScore(this.props);
  }

  componentDidUpdate(prevProps) {
    const prevId = prevProps.claim?.id;
    const nextId = this.props.claim?.id;
    if (nextId && nextId !== prevId) {
      this.loadScore(this.props);
    }
  }

  loadScore = (props) => {
    if (props.claim?.id) {
      props.fetchClaimFraudScore(parseInt(props.claim.id, 10));
    }
  };

  render() {
    const { score, fetching } = this.props;

    return (
      <Paper sx={{ p: 2, mt: 1, mb: 1 }} variant="outlined">
        <Typography variant="subtitle1" gutterBottom>
          <FormattedMessage module="claimguard" id="claimguard.panel.title" />
        </Typography>
        {fetching && !score ? (
          <Typography variant="body2">…</Typography>
        ) : !score ? (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage module="claimguard" id="claimguard.panel.noScore" />
          </Typography>
        ) : (
          <>
            <RiskBadge tier={score.riskTier} score={score.riskScore} size="medium" />
            <Typography variant="body2" sx={{ mt: 1 }}>
              {score.decisionReason}
            </Typography>
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              Rules: {score.ruleScore} | ML: {score.mlScore != null ? Math.round(score.mlScore) : "—"}
            </Typography>
          </>
        )}
      </Paper>
    );
  }
}

const mapStateToProps = (state) => ({
  score: state.claimguard?.score,
  fetching: state.claimguard?.fetching,
});

const mapDispatchToProps = (dispatch) =>
  bindActionCreators({ fetchClaimFraudScore }, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(ClaimGuardPanel);
