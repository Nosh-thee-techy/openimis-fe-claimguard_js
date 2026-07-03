import React, { Component } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { FormattedMessage } from "@openimis/fe-core";

/**
 * Captures reviewer justification before logging an override to the training pipeline.
 */
class OverrideModal extends Component {
  state = { reason: "" };

  handleConfirm = () => {
    const { reason } = this.state;
    if (reason.trim()) {
      this.props.onConfirm(reason.trim());
      this.setState({ reason: "" });
    }
  };

  handleClose = () => {
    this.setState({ reason: "" });
    this.props.onClose();
  };

  render() {
    const { open, titleId, submitting } = this.props;
    const { reason } = this.state;

    return (
      <Dialog open={open} onClose={this.handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <FormattedMessage module="claimguard" id={titleId || "claimguard.modal.title"} />
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            multiline
            minRows={4}
            fullWidth
            margin="dense"
            value={reason}
            onChange={(e) => this.setState({ reason: e.target.value })}
            placeholder="Verified with the clinic via phone; surgery was legitimate due to an emergency referral."
            label={<FormattedMessage module="claimguard" id="claimguard.modal.reason" />}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={this.handleClose}>
            <FormattedMessage module="claimguard" id="claimguard.modal.cancel" />
          </Button>
          <Button
            variant="contained"
            color="primary"
            disabled={!reason.trim() || submitting}
            onClick={this.handleConfirm}
          >
            <FormattedMessage module="claimguard" id="claimguard.modal.confirm" />
          </Button>
        </DialogActions>
      </Dialog>
    );
  }
}

export default OverrideModal;
