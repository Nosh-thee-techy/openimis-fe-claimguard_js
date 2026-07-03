import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { injectIntl } from "react-intl";
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { FormattedMessage, withHistory, withModulesManager } from "@openimis/fe-core";
import { fetchClaimFraudScores } from "../actions";
import RiskBadge from "./RiskBadge";

class FraudDashboardPage extends Component {
  componentDidMount() {
    this.props.fetchClaimFraudScores(null, 200);
  }

  tierCount = (tier) => this.props.scores.filter((s) => s.riskTier === tier).length;

  render() {
    const { scores, fetching, history, modulesManager } = this.props;
    const reviewsRoute = modulesManager.getRef("claim.route.reviews") || "claim/reviews";

    return (
      <Paper sx={{ p: 2, m: 1 }}>
        <Typography variant="h5" gutterBottom>
          <FormattedMessage module="claimguard" id="claimguard.dashboard.title" />
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          <FormattedMessage module="claimguard" id="claimguard.dashboard.subtitle" />
        </Typography>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { key: "total", value: scores.length, color: "#37474f" },
            { key: "green", value: this.tierCount("green"), color: "#2e7d32" },
            { key: "amber", value: this.tierCount("amber"), color: "#f57f17" },
            { key: "red", value: this.tierCount("red"), color: "#c62828" },
          ].map((card) => (
            <Grid item xs={6} md={3} key={card.key}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    <FormattedMessage module="claimguard" id={`claimguard.dashboard.${card.key}`} />
                  </Typography>
                  <Typography variant="h4" sx={{ color: card.color, fontWeight: 700 }}>
                    {fetching ? "…" : card.value}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {fetching ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  <FormattedMessage module="claimguard" id="claimguard.table.claimCode" />
                </TableCell>
                <TableCell>
                  <FormattedMessage module="claimguard" id="claimguard.table.tier" />
                </TableCell>
                <TableCell align="right">
                  <FormattedMessage module="claimguard" id="claimguard.table.riskScore" />
                </TableCell>
                <TableCell align="right">
                  <FormattedMessage module="claimguard" id="claimguard.table.ruleScore" />
                </TableCell>
                <TableCell align="right">
                  <FormattedMessage module="claimguard" id="claimguard.table.mlScore" />
                </TableCell>
                <TableCell>
                  <FormattedMessage module="claimguard" id="claimguard.table.reason" />
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {scores.map((s) => (
                <TableRow
                  key={s.id}
                  hover
                  sx={{ cursor: s.claim?.uuid ? "pointer" : "default" }}
                  onClick={() =>
                    s.claim?.uuid &&
                    history.push(`/${reviewsRoute}/review/${s.claim.uuid}`)
                  }
                >
                  <TableCell>{s.claim?.code || s.claim?.id}</TableCell>
                  <TableCell>
                    <RiskBadge tier={s.riskTier} score={s.riskScore} />
                  </TableCell>
                  <TableCell align="right">{s.riskScore}</TableCell>
                  <TableCell align="right">{s.ruleScore}</TableCell>
                  <TableCell align="right">{s.mlScore != null ? Math.round(s.mlScore) : "—"}</TableCell>
                  <TableCell>{s.decisionReason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>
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
