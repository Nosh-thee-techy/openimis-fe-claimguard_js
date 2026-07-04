import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import {
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { FormattedMessage, coreAlert, withModulesManager } from "@openimis/fe-core";
import { fetchClaimFraudScore, overrideClaimFraudScore } from "../actions";
import { normalizeTier } from "../tierUtils";
import RiskBadge from "./RiskBadge";
import RiskGauge from "./RiskGauge";
import TriggerChecklist from "./TriggerChecklist";
import OverrideModal from "./OverrideModal";

const PANEL_SX = {
  p: 2.5,
  mt: 2,
  mb: 2,
  bgcolor: "#f8fafc",
  borderRadius: 1,
  border: "1px solid #e2e8f0",
  boxShadow: "0 1px 3px 0 rgba(0,0,0,0.05), 0 1px 2px 0 rgba(0,0,0,0.03)",
  width: "100%",
  boxSizing: "border-box",
};

const ALERT_SX = {
  green: { bgcolor: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534" },
  amber: { bgcolor: "#fffbeb", border: "1px solid #fde68a", color: "#92400e" },
  red: { bgcolor: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b" },
};

class ClaimGuardXaiPanel extends Component {
  state = { modalOpen: false, pendingAction: null };

  componentDidMount() {
    this.loadScore(this.props);
  }

  componentDidUpdate(prevProps) {
    const prevKey = prevProps.claim?.uuid;
    const nextKey = this.props.claim?.uuid;
    if (nextKey && nextKey !== prevKey) {
      this.loadScore(this.props);
    }
  }

  loadScore = (props) => {
    const uuid = props.claim?.uuid;
    if (uuid && this.isValidUuid(uuid)) {
      props.fetchClaimFraudScore(uuid);
    }
  };

  isValidUuid = (uuid) =>
    typeof uuid === "string" &&
    uuid.length > 10 &&
    !uuid.includes("<") &&
    !uuid.includes(">");

  openModal = (action) => this.setState({ modalOpen: true, pendingAction: action });

  closeModal = () => this.setState({ modalOpen: false, pendingAction: null });

  handleOverride = async (reason) => {
    const { claim, score, pendingAction, overrideClaimFraudScore, coreAlert, onResolved } = this.props;
    if (!pendingAction) return;

    const claimUuid = claim?.uuid || score?.claim?.uuid;
    const claimId = score?.claim?.id || claim?.id;
    if (!claimUuid && !claimId) return;

    const targetScore =
      pendingAction === "approve" ? 15 : pendingAction === "reject" ? 85 : pendingAction === "force" ? 25 : 50;

    try {
      const response = await overrideClaimFraudScore({
        claimId: claimId ? parseInt(claimId, 10) : null,
        claimUuid,
        riskScore: targetScore,
        reason,
      });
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
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          <FormattedMessage module="claimguard" id="claimguard.actions.greenHint" />
        </Typography>
      );
    }

    if (tier === "amber") {
      return (
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          <Button variant="contained" color="success" size="medium" disabled={submittingOverride} onClick={() => this.openModal("approve")}>
            <FormattedMessage module="claimguard" id="claimguard.actions.approve" />
          </Button>
          <Button variant="contained" color="error" size="medium" disabled={submittingOverride} onClick={() => this.openModal("reject")}>
            <FormattedMessage module="claimguard" id="claimguard.actions.reject" />
          </Button>
        </Stack>
      );
    }

    if (tier === "red") {
      return (
        <Button variant="contained" color="warning" size="medium" disabled={submittingOverride} onClick={() => this.openModal("force")}>
          <FormattedMessage module="claimguard" id="claimguard.actions.forceOverride" />
        </Button>
      );
    }

    return null;
  };

  render() {
    const { score, fetching, error, claim } = this.props;
    const { modalOpen, pendingAction } = this.state;

    const modalTitleId =
      pendingAction === "force"
        ? "claimguard.modal.titleForce"
        : pendingAction === "reject"
          ? "claimguard.modal.titleReject"
          : "claimguard.modal.titleApprove";

    const tier = score ? normalizeTier(score.riskTier, score.riskScore) : null;
    const alertStyle = ALERT_SX[tier] || ALERT_SX.amber;

    return (
      <Paper elevation={0} sx={PANEL_SX}>
        <Stack direction="row" alignItems="center" spacing={1} mb={2}>
          <ShieldOutlinedIcon sx={{ color: "#00897b" }} />
          <Typography variant="h6" fontWeight={700} sx={{ color: "#1e293b" }}>
            <FormattedMessage module="claimguard" id="claimguard.panel.title" />
          </Typography>
        </Stack>

        {!this.isValidUuid(claim?.uuid) ? (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage module="claimguard" id="claimguard.panel.noClaim" />
          </Typography>
        ) : fetching && !score ? (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage module="claimguard" id="claimguard.panel.loading" />
          </Typography>
        ) : error ? (
          <Typography variant="body2" color="error">
            <FormattedMessage module="claimguard" id="claimguard.panel.error" />
          </Typography>
        ) : !score ? (
          <Typography variant="body2" color="text.secondary">
            <FormattedMessage module="claimguard" id="claimguard.panel.noScore" />
          </Typography>
        ) : (
          <>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ sm: "center" }}>
              <RiskGauge score={score.riskScore} tier={tier} />
              <Box flex={1}>
                <RiskBadge tier={tier} score={score.riskScore} size="medium" showLabel />
                <Typography variant="body2" sx={{ color: "#64748b", mt: 1 }}>
                  <FormattedMessage module="claimguard" id="claimguard.panel.scoreHint" />
                </Typography>
                {score.isOverridden && (
                  <Typography variant="caption" display="block" sx={{ color: "#64748b", mt: 0.5 }}>
                    <FormattedMessage module="claimguard" id="claimguard.panel.overridden" />
                    {score.overrideReason ? `: ${score.overrideReason}` : ""}
                  </Typography>
                )}
              </Box>
            </Stack>

            <Box sx={{ ...alertStyle, borderRadius: 1, p: 1.5, mt: 2.5 }}>
              <Typography variant="body2" fontWeight={700}>
                {score.decisionReason}
              </Typography>
            </Box>

            <TriggerChecklist triggeredRules={score.triggeredRules} mlScore={score.mlScore} />

            <Divider sx={{ my: 2.5, borderColor: "#e2e8f0" }} />

            <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#334155", mb: 1.5 }}>
              <FormattedMessage module="claimguard" id="claimguard.panel.resolution" />
            </Typography>
            {this.renderActions(tier)}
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
  error: state.claimguard?.error,
});

const mapDispatchToProps = (dispatch) =>
  bindActionCreators({ fetchClaimFraudScore, overrideClaimFraudScore, coreAlert }, dispatch);

export default withModulesManager(connect(mapStateToProps, mapDispatchToProps)(ClaimGuardXaiPanel));
