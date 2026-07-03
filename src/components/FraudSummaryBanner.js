import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { Alert, AlertTitle, Button, Typography } from "@mui/material";
import { FormattedMessage, historyPush, withHistory, withModulesManager } from "@openimis/fe-core";
import { fetchClaimFraudScores } from "../actions";

/**
 * Banner injected above the claim review searcher table.
 */
class FraudSummaryBanner extends Component {
  componentDidMount() {
    this.props.fetchClaimFraudScores(null, 500);
  }

  render() {
    const { scores, history, modulesManager } = this.props;
    const green = scores.filter((s) => s.riskTier === "green").length;
    const amber = scores.filter((s) => s.riskTier === "amber").length;
    const red = scores.filter((s) => s.riskTier === "red").length;

    if (!scores.length) return null;

    return (
      <Alert
        severity={red > 0 ? "error" : amber > 0 ? "warning" : "success"}
        sx={{ mb: 2 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => historyPush(modulesManager, history, "claimguard.route.dashboard")}
          >
            <FormattedMessage module="claimguard" id="claimguard.banner.link" />
          </Button>
        }
      >
        <AlertTitle>
          <FormattedMessage module="claimguard" id="claimguard.banner.title" />
        </AlertTitle>
        <Typography variant="body2">
          <FormattedMessage
            module="claimguard"
            id="claimguard.banner.summary"
            values={{ total: scores.length, green, amber, red }}
          />
        </Typography>
      </Alert>
    );
  }
}

const mapStateToProps = (state) => ({
  scores: state.claimguard?.scores || [],
});

const mapDispatchToProps = (dispatch) =>
  bindActionCreators({ fetchClaimFraudScores }, dispatch);

export default withModulesManager(
  withHistory(connect(mapStateToProps, mapDispatchToProps)(FraudSummaryBanner)),
);
