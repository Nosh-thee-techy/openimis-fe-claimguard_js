import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { FormattedMessage, historyPush, withHistory, withModulesManager } from "@openimis/fe-core";
import { fetchClaimFraudScores } from "../actions";
import { CARD_SX, TEAL, TIER_COLORS } from "../dashboardTheme";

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

    const accent = red > 0 ? TIER_COLORS.red : amber > 0 ? TIER_COLORS.amber : TIER_COLORS.green;

    return (
      <Card
        sx={{
          ...CARD_SX,
          mb: 2,
          borderLeft: `4px solid ${accent.main}`,
          background: `linear-gradient(90deg, ${accent.light} 0%, #ffffff 45%)`,
        }}
      >
        <CardContent sx={{ py: 2, px: 2.5, "&:last-child": { pb: 2 } }}>
          <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: accent.light,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ShieldOutlinedIcon sx={{ color: accent.main }} />
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#0f172a" }}>
                  <FormattedMessage module="claimguard" id="claimguard.banner.title" />
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  <FormattedMessage
                    module="claimguard"
                    id="claimguard.banner.summary"
                    values={{ total: scores.length, green, amber, red }}
                  />
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              onClick={() => historyPush(modulesManager, history, "claimguard.route.dashboard")}
              sx={{
                bgcolor: TEAL,
                textTransform: "none",
                fontWeight: 700,
                borderRadius: 2,
                px: 2.5,
                boxShadow: "0 4px 14px rgba(15,118,110,0.35)",
                "&:hover": { bgcolor: "#0d9488" },
              }}
            >
              <FormattedMessage module="claimguard" id="claimguard.banner.link" />
            </Button>
          </Box>
        </CardContent>
      </Card>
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
