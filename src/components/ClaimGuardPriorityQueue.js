import React, { Component } from "react";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { FormattedMessage, formatAmount, historyPush, withHistory, withModulesManager } from "@openimis/fe-core";
import { injectIntl } from "react-intl";
import { fetchClaimFraudScores } from "../actions";
import ClaimGuardStatusCell from "./ClaimGuardStatusCell";

const TIER_ORDER = { red: 0, amber: 1, green: 2 };

/**
 * Step 1 — risk-prioritized queue injected above the standard claims Searcher.
 */
class ClaimGuardPriorityQueue extends Component {
  componentDidMount() {
    this.props.fetchClaimFraudScores(null, 50);
  }

  sortedScores = () => {
    const { scores } = this.props;
    return [...scores].sort((a, b) => {
      const tierDiff = (TIER_ORDER[a.riskTier] ?? 9) - (TIER_ORDER[b.riskTier] ?? 9);
      if (tierDiff !== 0) return tierDiff;
      return (b.riskScore || 0) - (a.riskScore || 0);
    });
  };

  openClaim = (uuid) => {
    const { modulesManager, history } = this.props;
    if (!uuid || typeof uuid !== "string" || uuid.length < 32 || uuid.includes("<")) return;
    historyPush(modulesManager, history, "claim.route.review", [uuid]);
  };

  render() {
    const { scores, fetching, intl, modulesManager } = this.props;
    if (fetching && !scores.length) return null;
    if (!scores.length) return null;

    const rows = this.sortedScores().slice(0, 15);

    return (
      <Paper sx={{ p: 2, mb: 2 }} variant="outlined">
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          <FormattedMessage module="claimguard" id="claimguard.queue.title" />
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          <FormattedMessage module="claimguard" id="claimguard.queue.subtitle" />
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell><FormattedMessage module="claimguard" id="claimguard.table.claimCode" /></TableCell>
              <TableCell><FormattedMessage module="claimguard" id="claimguard.table.facility" /></TableCell>
              <TableCell><FormattedMessage module="claimguard" id="claimguard.table.patient" /></TableCell>
              <TableCell align="right"><FormattedMessage module="claimguard" id="claimguard.table.amount" /></TableCell>
              <TableCell><FormattedMessage module="claimguard" id="claimguard.table.status" /></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((s) => (
              <TableRow
                key={s.id}
                hover
                sx={{ cursor: s.claim?.uuid ? "pointer" : "default" }}
                onClick={() => this.openClaim(s.claim?.uuid)}
              >
                <TableCell>{s.claim?.code || s.claim?.id}</TableCell>
                <TableCell>{s.claim?.healthFacility?.name || s.claim?.healthFacility?.code || "—"}</TableCell>
                <TableCell>
                  {s.claim?.insuree
                    ? `${s.claim.insuree.lastName || ""} ${s.claim.insuree.otherNames || ""}`.trim()
                    : "—"}
                </TableCell>
                <TableCell align="right">
                  {s.claim?.claimed != null
                    ? formatAmount(modulesManager, intl, s.claim.claimed)
                    : "—"}
                </TableCell>
                <TableCell>
                  <ClaimGuardStatusCell tier={s.riskTier} score={s.riskScore} reason={s.decisionReason} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    );
  }
}

const mapStateToProps = (state) => ({
  scores: state.claimguard?.scores || [],
  fetching: state.claimguard?.fetching,
});

const mapDispatchToProps = (dispatch) =>
  bindActionCreators({ fetchClaimFraudScores }, dispatch);

export default withModulesManager(
  withHistory(connect(mapStateToProps, mapDispatchToProps)(injectIntl(ClaimGuardPriorityQueue))),
);
