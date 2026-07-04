import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import GppGoodOutlinedIcon from "@mui/icons-material/GppGoodOutlined";
import HistoryIcon from "@mui/icons-material/History";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { FormattedMessage, coreAlert, withModulesManager } from "@openimis/fe-core";
import { fetchClaimFraudScore, overrideClaimFraudScore } from "../actions";
import { normalizeTier } from "../tierUtils";
import {
  CARD_SX,
  DASHBOARD_GRADIENT,
  TEAL,
  TEAL_GRADIENT,
  TIER_COLORS,
} from "../dashboardTheme";
import RiskBadge from "./RiskBadge";
import RiskGauge from "./RiskGauge";
import ScoreBreakdown from "./ScoreBreakdown";
import TriggerChecklist from "./TriggerChecklist";
import OverrideModal from "./OverrideModal";

const PANEL_WRAPPER_SX = {
  background: DASHBOARD_GRADIENT,
  borderRadius: 3,
  p: { xs: 2, md: 2.5 },
  mt: 2,
  mb: 2,
  width: "100%",
  boxSizing: "border-box",
};

const DECISION_ICONS = {
  green: CheckCircleOutlineIcon,
  amber: WarningAmberIcon,
  red: ErrorOutlineIcon,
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
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            p: 2,
            borderRadius: 2,
            bgcolor: "#f0fdf4",
            border: "1px solid #bbf7d0",
          }}
        >
          <GppGoodOutlinedIcon sx={{ color: "#16a34a" }} />
          <Typography variant="body2" sx={{ color: "#166534", fontWeight: 500 }}>
            <FormattedMessage module="claimguard" id="claimguard.actions.greenHint" />
          </Typography>
        </Box>
      );
    }

    if (tier === "amber") {
      return (
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            disabled={submittingOverride}
            onClick={() => this.openModal("approve")}
            sx={{ bgcolor: "#16a34a", fontWeight: 700, textTransform: "none", borderRadius: 2, px: 3, "&:hover": { bgcolor: "#15803d" } }}
          >
            <FormattedMessage module="claimguard" id="claimguard.actions.approve" />
          </Button>
          <Button
            variant="contained"
            disabled={submittingOverride}
            onClick={() => this.openModal("reject")}
            sx={{ bgcolor: "#dc2626", fontWeight: 700, textTransform: "none", borderRadius: 2, px: 3, "&:hover": { bgcolor: "#b91c1c" } }}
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
          disabled={submittingOverride}
          onClick={() => this.openModal("force")}
          sx={{
            background: TEAL_GRADIENT,
            fontWeight: 700,
            textTransform: "none",
            borderRadius: 2,
            px: 3,
            boxShadow: "0 4px 14px rgba(15,118,110,0.35)",
            "&:hover": { opacity: 0.92 },
          }}
        >
          <FormattedMessage module="claimguard" id="claimguard.actions.forceOverride" />
        </Button>
      );
    }

    return null;
  };

  renderEmpty = (messageId) => (
    <Card sx={CARD_SX}>
      <CardContent sx={{ py: 4, textAlign: "center" }}>
        <ShieldOutlinedIcon sx={{ color: "#94a3b8", fontSize: 40, mb: 1 }} />
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          <FormattedMessage module="claimguard" id={messageId} />
        </Typography>
      </CardContent>
    </Card>
  );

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
    const tierColors = TIER_COLORS[tier] || TIER_COLORS.amber;
    const DecisionIcon = DECISION_ICONS[tier] || WarningAmberIcon;

    return (
      <Box sx={PANEL_WRAPPER_SX}>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              background: TEAL_GRADIENT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 14px rgba(15,118,110,0.3)",
            }}
          >
            <AutoAwesomeIcon sx={{ color: "#fff", fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={800} sx={{ color: "#0f172a", lineHeight: 1.2 }}>
              <FormattedMessage module="claimguard" id="claimguard.panel.title" />
            </Typography>
            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 500 }}>
              <FormattedMessage module="claimguard" id="claimguard.panel.subtitle" />
            </Typography>
          </Box>
        </Box>

        {!this.isValidUuid(claim?.uuid) ? (
          this.renderEmpty("claimguard.panel.noClaim")
        ) : fetching && !score ? (
          <Card sx={CARD_SX}>
            <CardContent sx={{ py: 5, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <CircularProgress sx={{ color: TEAL }} size={36} />
              <Typography variant="body2" sx={{ color: "#64748b" }}>
                <FormattedMessage module="claimguard" id="claimguard.panel.loading" />
              </Typography>
            </CardContent>
          </Card>
        ) : error ? (
          this.renderEmpty("claimguard.panel.error")
        ) : !score ? (
          this.renderEmpty("claimguard.panel.noScore")
        ) : (
          <Grid container spacing={2}>
            {/* Left: score hero */}
            <Grid item xs={12} md={4}>
              <Card sx={{ ...CARD_SX, height: "100%" }}>
                <CardContent sx={{ p: 3, textAlign: "center" }}>
                  <RiskGauge score={score.riskScore} tier={tier} size={148} />
                  <Box mt={2}>
                    <RiskBadge tier={tier} score={score.riskScore} size="medium" showLabel />
                  </Box>
                  <Typography variant="body2" sx={{ color: "#64748b", mt: 1.5, px: 1 }}>
                    <FormattedMessage module="claimguard" id="claimguard.panel.scoreHint" />
                  </Typography>
                  {score.isOverridden && (
                    <Box
                      sx={{
                        mt: 2,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#f1f5f9",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1,
                        textAlign: "left",
                      }}
                    >
                      <HistoryIcon sx={{ color: "#64748b", fontSize: 18, mt: 0.25 }} />
                      <Box>
                        <Typography variant="caption" fontWeight={700} sx={{ color: "#475569" }}>
                          <FormattedMessage module="claimguard" id="claimguard.panel.overridden" />
                        </Typography>
                        {score.overrideReason && (
                          <Typography variant="caption" display="block" sx={{ color: "#64748b", mt: 0.25 }}>
                            {score.overrideReason}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  )}
                  <ScoreBreakdown
                    ruleScore={score.ruleScore}
                    mlScore={score.mlScore}
                    tier={tier}
                    riskScore={score.riskScore}
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Right: explanation + triggers + actions */}
            <Grid item xs={12} md={8}>
              <Card sx={{ ...CARD_SX, height: "100%" }}>
                <CardContent sx={{ p: 3 }}>
                  {/* Decision banner */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 2,
                      p: 2.5,
                      borderRadius: 2.5,
                      bgcolor: tierColors.light,
                      border: `1px solid ${tierColors.main}33`,
                      mb: 2.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                      }}
                    >
                      <DecisionIcon sx={{ color: tierColors.main, fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="overline" sx={{ color: tierColors.main, fontWeight: 800, letterSpacing: 1 }}>
                        <FormattedMessage module="claimguard" id="claimguard.panel.verdict" />
                      </Typography>
                      <Typography variant="body1" fontWeight={700} sx={{ color: "#0f172a", lineHeight: 1.5 }}>
                        {score.decisionReason}
                      </Typography>
                    </Box>
                  </Box>

                  <TriggerChecklist triggeredRules={score.triggeredRules} mlScore={score.mlScore} />

                  {/* Resolution */}
                  <Paper
                    elevation={0}
                    sx={{
                      mt: 3,
                      p: 2.5,
                      borderRadius: 2.5,
                      bgcolor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#0f172a", mb: 1.5 }}>
                      <FormattedMessage module="claimguard" id="claimguard.panel.resolution" />
                    </Typography>
                    {this.renderActions(tier)}
                  </Paper>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        <OverrideModal
          open={modalOpen}
          titleId={modalTitleId}
          submitting={this.props.submittingOverride}
          onClose={this.closeModal}
          onConfirm={this.handleOverride}
        />
      </Box>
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
