import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { FormattedMessage, coreAlert, withModulesManager } from "@openimis/fe-core";
import { fetchClaimFraudScore, overrideClaimFraudScore } from "../actions";
import RiskBadge from "./RiskBadge";
import RiskGauge from "./RiskGauge";
import TriggerChecklist from "./TriggerChecklist";
import OverrideModal from "./OverrideModal";

const TIER_ALERT = {
  green: "success",
  amber: "warning",
  red: "error",
};

/**
 * Step 2 & 3 — XAI panel with gauge, triggers, plain-language flag, and tier actions.
 */
class ClaimGuardXaiPanel extends Component {
  state = { modalOpen: false, pendingAction: null };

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

  openModal = (action) => this.setState({ modalOpen: true, pendingAction: action });

  closeModal = () => this.setState({ modalOpen: false, pendingAction: null });

  handleOverride = async (reason) => {
    const { claim, pendingAction, overrideClaimFraudScore, coreAlert, onResolved } = this.props;
    if (!claim?.id || !pendingAction) return;

    const targetScore =
      pendingAction === "approve" ? 15 : pendingAction === "reject" ? 85 : pendingAction === "force" ? 25 : 50;

    try {
      const response = await overrideClaimFraudScore(parseInt(claim.id, 10), targetScore, reason);
      const errors = response?.payload?.errors || response?.error;
      if (errors) {
        const msg = Array.isArray(errors) ? errors[0]?.message : String(errors);
        coreAlert(null, msg || "Override failed");
        return;
      }
      coreAlert(
        <FormattedMessage module="claimguard" id="claimguard.toast.success" />,
        <FormattedMessage module="claimguard" id="claimguard.toast.detail" />,
      );
      this.closeModal();
      this.loadScore(this.props);
      if (onResolved) onResolved();
    } catch (e) {
      coreAlert(null, e?.message || "Override failed");
    }
  };

  renderActions = (tier) => {
    const { submittingOverride } = this.props;

    if (tier === "green") {
      return (
        <Typography variant="caption" color="text.secondary">
          <FormattedMessage module="claimguard" id="claimguard.actions.greenHint" />
        </Typography>
      );
    }

    if (tier === "amber") {
      return (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            color="success"
            size="small"
            disabled={submittingOverride}
            onClick={() => this.openModal("approve")}
          >
            <FormattedMessage module="claimguard" id="claimguard.actions.approve" />
          </Button>
          <Button
            variant="contained"
            color="error"
            size="small"
            disabled={submittingOverride}
            onClick={() => this.openModal("reject")}
          >
            <FormattedMessage module="claimguard" id="claimguard.actions.reject" />
          </Button>
        </Stack>
      );
    }

    if (tier === "red") {
      return (
        <Button
          variant="contained"
          color="warning"
          size="small"
          disabled={submittingOverride}
          onClick={() => this.openModal("force")}
        >
          <FormattedMessage module="claimguard" id="claimguard.actions.forceOverride" />
        </Button>
      );
    }

    return null;
  };

  render() {
    const { score, fetching, compact } = this.props;
    const { modalOpen, pendingAction } = this.state;

    const modalTitleId =
      pendingAction === "force"
        ? "claimguard.modal.titleForce"
        : pendingAction === "reject"
          ? "claimguard.modal.titleReject"
          : "claimguard.modal.titleApprove";

    return (
      <Paper sx={{ p: 2, ...(compact ? {} : { height: "100%" }) }} variant="outlined">
        <Typography variant="subtitle1" gutterBottom fontWeight={600}>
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
            <Box display="flex" gap={2} alignItems="flex-start" flexWrap="wrap">
              <RiskGauge score={score.riskScore} tier={score.riskTier} />
              <Box flex={1} minWidth={160}>
                <RiskBadge tier={score.riskTier} score={score.riskScore} size="medium" showLabel />
                {score.isOverridden && (
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                    <FormattedMessage module="claimguard" id="claimguard.panel.overridden" />
                    {score.overrideReason ? `: ${score.overrideReason}` : ""}
                  </Typography>
                )}
              </Box>
            </Box>

            <Alert severity={TIER_ALERT[score.riskTier] || "info"} sx={{ mt: 2 }}>
              <Typography variant="body2" fontWeight={600}>
                {score.decisionReason}
              </Typography>
            </Alert>

            <TriggerChecklist triggeredRules={score.triggeredRules} mlScore={score.mlScore} />

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              <FormattedMessage module="claimguard" id="claimguard.panel.resolution" />
            </Typography>
            {this.renderActions(score.riskTier)}
          </>
        )}

        <OverrideModal
          open={modalOpen}
          titleId={modalTitleId}
          submitting={this.props.submittingOverride}
          onClose={this.closeModal}
          onConfirm={this.handleOverride}
        />
      </Paper>
    );
  }
}

const mapStateToProps = (state) => ({
  score: state.claimguard?.score,
  fetching: state.claimguard?.fetching,
  submittingOverride: state.claimguard?.submittingOverride,
});

const mapDispatchToProps = (dispatch) =>
  bindActionCreators({ fetchClaimFraudScore, overrideClaimFraudScore, coreAlert }, dispatch);

export default withModulesManager(connect(mapStateToProps, mapDispatchToProps)(ClaimGuardXaiPanel));
