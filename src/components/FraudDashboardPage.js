import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { injectIntl } from "react-intl";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import BlockIcon from "@mui/icons-material/Block";
import AnalyticsOutlinedIcon from "@mui/icons-material/AnalyticsOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import {
  FormattedMessage,
  formatAmount,
  historyPush,
  withHistory,
  withModulesManager,
} from "@openimis/fe-core";
import { fetchClaimFraudScores } from "../actions";
import ClaimGuardStatusCell from "./ClaimGuardStatusCell";
import DashboardMetricCard from "./DashboardMetricCard";
import TierDistributionBar from "./TierDistributionBar";
import {
  CARD_HEADER_SX,
  CARD_SX,
  DASHBOARD_GRADIENT,
  TABLE_HEAD_SX,
  TABLE_ROW_SX,
  TEAL,
  TEAL_GRADIENT,
  TIER_COLORS,
} from "../dashboardTheme";

const TIER_ORDER = { red: 0, amber: 1, green: 2 };

class FraudDashboardPage extends Component {
  componentDidMount() {
    this.props.fetchClaimFraudScores(null, 200);
  }

  tierCount = (tier) => this.props.scores.filter((s) => s.riskTier === tier).length;

  sortedScores = () =>
    [...this.props.scores].sort((a, b) => {
      const tierDiff = (TIER_ORDER[a.riskTier] ?? 9) - (TIER_ORDER[b.riskTier] ?? 9);
      if (tierDiff !== 0) return tierDiff;
      return (b.riskScore || 0) - (a.riskScore || 0);
    });

  totalAtRisk = () =>
    this.props.scores
      .filter((s) => s.riskTier === "red" || s.riskTier === "amber")
      .reduce((sum, s) => sum + (Number(s.claim?.claimed) || 0), 0);

  avgScore = () => {
    const { scores } = this.props;
    if (!scores.length) return 0;
    return Math.round(scores.reduce((sum, s) => sum + (s.riskScore || 0), 0) / scores.length);
  };

  autoRate = () => {
    const total = this.props.scores.length;
    if (!total) return 0;
    return Math.round((this.tierCount("green") / total) * 100);
  };

  topPriority = () => this.sortedScores().find((s) => s.riskTier === "red" || s.riskTier === "amber");

  openClaim = (uuid) => {
    const { modulesManager, history } = this.props;
    if (uuid && uuid.length >= 32) {
      historyPush(modulesManager, history, "claim.route.review", [uuid]);
    }
  };

  render() {
    const { scores, fetching, history, modulesManager, intl } = this.props;
    const rows = this.sortedScores();
    const green = this.tierCount("green");
    const amber = this.tierCount("amber");
    const red = this.tierCount("red");
    const priority = this.topPriority();
    const atRisk = this.totalAtRisk();

    return (
      <Box sx={{ background: DASHBOARD_GRADIENT, minHeight: "calc(100vh - 64px)", p: { xs: 2, md: 3 }, mx: -1, mt: -1 }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ color: TEAL, fontWeight: 600, mb: 0.5 }}>
            <FormattedMessage module="claimguard" id="claimguard.dashboard.greeting" />
          </Typography>
          <Typography variant="h4" fontWeight={800} sx={{ color: "#0f172a", letterSpacing: "-0.02em" }}>
            <FormattedMessage module="claimguard" id="claimguard.dashboard.title" />
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
            <FormattedMessage module="claimguard" id="claimguard.dashboard.subtitle" />
          </Typography>
        </Box>

        {/* Top row: priority claim + distribution */}
        <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
          <Grid item xs={12} md={7}>
            <Card sx={CARD_SX}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={CARD_HEADER_SX}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <ShieldOutlinedIcon sx={{ color: TEAL }} />
                    <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#0f172a" }}>
                      <FormattedMessage module="claimguard" id="claimguard.dashboard.priorityClaim" />
                    </Typography>
                  </Box>
                  {priority && (
                    <Button
                      size="small"
                      sx={{ color: TEAL, fontWeight: 600, textTransform: "none" }}
                      onClick={() => this.openClaim(priority.claim?.uuid)}
                    >
                      <FormattedMessage module="claimguard" id="claimguard.dashboard.reviewNow" />
                    </Button>
                  )}
                </Box>
                {fetching && !priority ? (
                  <CircularProgress size={28} sx={{ color: TEAL }} />
                ) : priority ? (
                  <Box
                    onClick={() => this.openClaim(priority.claim?.uuid)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      p: 2.5,
                      borderRadius: 2.5,
                      bgcolor: priority.riskTier === "red" ? TIER_COLORS.red.light : TIER_COLORS.amber.light,
                      cursor: "pointer",
                      transition: "transform 0.15s ease",
                      "&:hover": { transform: "translateY(-2px)" },
                    }}
                  >
                    <Box>
                      <Typography variant="h6" fontWeight={800} sx={{ color: "#0f172a" }}>
                        {priority.claim?.code || priority.claim?.id}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
                        {priority.claim?.healthFacility?.name || priority.claim?.healthFacility?.code || "—"}
                        {" · "}
                        {priority.claim?.insuree
                          ? `${priority.claim.insuree.lastName || ""} ${priority.claim.insuree.otherNames || ""}`.trim()
                          : "—"}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", mt: 0.5 }}>
                        {priority.decisionReason}
                      </Typography>
                    </Box>
                    <Box textAlign="right">
                      <ClaimGuardStatusCell
                        tier={priority.riskTier}
                        score={priority.riskScore}
                        reason={null}
                      />
                      {priority.claim?.claimed != null && (
                        <Typography variant="h6" fontWeight={700} sx={{ color: "#0f172a", mt: 1 }}>
                          {formatAmount(modulesManager, intl, priority.claim.claimed)}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ) : (
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    <FormattedMessage module="claimguard" id="claimguard.dashboard.noPriority" />
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={5}>
            <Card sx={{ ...CARD_SX, height: "100%" }}>
              <CardContent sx={{ p: 3, height: "100%" }}>
                <Box sx={CARD_HEADER_SX}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <AnalyticsOutlinedIcon sx={{ color: TEAL }} />
                    <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#0f172a" }}>
                      <FormattedMessage module="claimguard" id="claimguard.dashboard.distribution" />
                    </Typography>
                  </Box>
                </Box>
                <TierDistributionBar green={green} amber={amber} red={red} total={scores.length} />
                <Box display="flex" gap={4} mt={1}>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
                      PL
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ color: "#0f172a" }}>
                      {fetching ? "…" : scores.length}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
                      <FormattedMessage module="claimguard" id="claimguard.dashboard.red" />
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ color: TIER_COLORS.red.main }}>
                      {fetching ? "…" : red}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
                      <FormattedMessage module="claimguard" id="claimguard.dashboard.amber" />
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ color: TIER_COLORS.amber.main }}>
                      {fetching ? "…" : amber}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
                      <FormattedMessage module="claimguard" id="claimguard.dashboard.green" />
                    </Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ color: TIER_COLORS.green.main }}>
                      {fetching ? "…" : green}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* KPI metric cards */}
        <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
          <Grid item xs={6} md={3}>
            <DashboardMetricCard
              loading={fetching}
              label={<FormattedMessage module="claimguard" id="claimguard.dashboard.total" />}
              value={scores.length}
              iconBg="#dbeafe"
              icon={<ShieldOutlinedIcon sx={{ color: "#2563eb", fontSize: 28 }} />}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <DashboardMetricCard
              loading={fetching}
              label={<FormattedMessage module="claimguard" id="claimguard.dashboard.autoRate" />}
              value={`${this.autoRate()}%`}
              iconBg="#dcfce7"
              icon={<TrendingUpIcon sx={{ color: "#16a34a", fontSize: 28 }} />}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <DashboardMetricCard
              loading={fetching}
              label={<FormattedMessage module="claimguard" id="claimguard.dashboard.atRisk" />}
              value={atRisk > 0 ? formatAmount(modulesManager, intl, atRisk) : "—"}
              iconBg="#fef3c7"
              icon={<AccountBalanceWalletOutlinedIcon sx={{ color: "#d97706", fontSize: 28 }} />}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <DashboardMetricCard
              loading={fetching}
              label={<FormattedMessage module="claimguard" id="claimguard.dashboard.avgScore" />}
              value={`${this.avgScore()}%`}
              iconBg="#f3e8ff"
              icon={<SpeedOutlinedIcon sx={{ color: "#9333ea", fontSize: 28 }} />}
            />
          </Grid>
        </Grid>

        {/* Bottom row: table + CTA */}
        <Grid container spacing={2.5}>
          <Grid item xs={12} lg={8}>
            <Card sx={CARD_SX}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={CARD_HEADER_SX}>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#0f172a" }}>
                    <FormattedMessage module="claimguard" id="claimguard.dashboard.standings" />
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#94a3b8", fontWeight: 600 }}>
                    {rows.length} <FormattedMessage module="claimguard" id="claimguard.dashboard.total" />
                  </Typography>
                </Box>

                {fetching ? (
                  <Box display="flex" justifyContent="center" py={6}>
                    <CircularProgress sx={{ color: TEAL }} />
                  </Box>
                ) : (
                  <Box sx={{ overflowX: "auto" }}>
                    <Table size="small" sx={TABLE_HEAD_SX}>
                      <TableHead>
                        <TableRow>
                          <TableCell>#</TableCell>
                          <TableCell>
                            <FormattedMessage module="claimguard" id="claimguard.table.claimCode" />
                          </TableCell>
                          <TableCell>
                            <FormattedMessage module="claimguard" id="claimguard.table.facility" />
                          </TableCell>
                          <TableCell align="right">
                            <FormattedMessage module="claimguard" id="claimguard.table.amount" />
                          </TableCell>
                          <TableCell>
                            <FormattedMessage module="claimguard" id="claimguard.table.status" />
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {rows.map((s, idx) => (
                          <TableRow
                            key={s.id}
                            sx={{ ...TABLE_ROW_SX, cursor: s.claim?.uuid ? "pointer" : "default" }}
                            onClick={() => this.openClaim(s.claim?.uuid)}
                          >
                            <TableCell>
                              <Typography variant="body2" fontWeight={700} sx={{ color: "#94a3b8" }}>
                                {idx + 1}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600} sx={{ color: "#0f172a" }}>
                                {s.claim?.code || s.claim?.id}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ color: "#475569" }}>
                                {s.claim?.healthFacility?.name || s.claim?.healthFacility?.code || "—"}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" fontWeight={600} sx={{ color: "#0f172a" }}>
                                {s.claim?.claimed != null ? formatAmount(modulesManager, intl, s.claim.claimed) : "—"}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <ClaimGuardStatusCell tier={s.riskTier} score={s.riskScore} reason={s.decisionReason} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Box
              sx={{
                background: TEAL_GRADIENT,
                borderRadius: 3,
                p: 3,
                height: "100%",
                minHeight: 220,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 12px 40px rgba(15, 118, 110, 0.35)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  right: -20,
                  bottom: -20,
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  bgcolor: "rgba(255,255,255,0.08)",
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  right: 40,
                  top: -30,
                  width: 80,
                  height: 80,
                  borderRadius: 3,
                  bgcolor: "rgba(255,255,255,0.06)",
                  transform: "rotate(25deg)",
                }}
              />
              <Box>
                <Typography
                  variant="caption"
                  sx={{
                    color: "rgba(255,255,255,0.75)",
                    fontWeight: 700,
                    letterSpacing: 1.5,
                    textTransform: "uppercase",
                  }}
                >
                  <FormattedMessage module="claimguard" id="claimguard.dashboard.cta.tag" />
                </Typography>
                <Typography variant="h5" fontWeight={800} sx={{ color: "#fff", mt: 1, lineHeight: 1.3 }}>
                  <FormattedMessage module="claimguard" id="claimguard.dashboard.cta.title" />
                </Typography>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.85)", mt: 1.5 }}>
                  <FormattedMessage
                    module="claimguard"
                    id="claimguard.dashboard.cta.subtitle"
                    values={{ red, amber }}
                  />
                </Typography>
              </Box>
              <Button
                variant="contained"
                sx={{
                  mt: 3,
                  bgcolor: "#fff",
                  color: TEAL,
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 3,
                  alignSelf: "flex-start",
                  "&:hover": { bgcolor: "#f0fdfa" },
                }}
                onClick={() => {
                  const first = rows.find((s) => s.riskTier === "red" || s.riskTier === "amber");
                  if (first) this.openClaim(first.claim?.uuid);
                }}
                disabled={!rows.some((s) => s.riskTier === "red" || s.riskTier === "amber")}
              >
                <FormattedMessage module="claimguard" id="claimguard.dashboard.cta.button" />
              </Button>
            </Box>

            {/* Mini tier legend cards */}
            <Grid container spacing={1.5} sx={{ mt: 2 }}>
              {[
                { tier: "green", count: green, icon: <CheckCircleOutlineIcon />, colors: TIER_COLORS.green },
                { tier: "amber", count: amber, icon: <WarningAmberIcon />, colors: TIER_COLORS.amber },
                { tier: "red", count: red, icon: <BlockIcon />, colors: TIER_COLORS.red },
              ].map((item) => (
                <Grid item xs={4} key={item.tier}>
                  <Card sx={{ ...CARD_SX, boxShadow: "0 4px 16px rgba(15,23,42,0.06)" }}>
                    <CardContent sx={{ p: 1.5, textAlign: "center", "&:last-child": { pb: 1.5 } }}>
                      <Box sx={{ color: item.colors.main, mb: 0.5 }}>{item.icon}</Box>
                      <Typography variant="h6" fontWeight={800} sx={{ color: "#0f172a" }}>
                        {fetching ? "…" : item.count}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Box>
    );
  }
}

const mapStateToProps = (state) => ({
  scores: state.claimguard?.scores || [],
  fetching: state.claimguard?.fetching || false,
});

const mapDispatchToProps = (dispatch) =>
  bindActionCreators({ fetchClaimFraudScores }, dispatch);

export default withModulesManager(
  withHistory(connect(mapStateToProps, mapDispatchToProps)(injectIntl(FraudDashboardPage))),
);
