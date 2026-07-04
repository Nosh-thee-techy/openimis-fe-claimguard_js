import React, { Component } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { FormattedMessage } from "@openimis/fe-core";
import { TEAL } from "../dashboardTheme";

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
      <Dialog
        open={open}
        onClose={this.handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, overflow: "hidden" },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: "#ccfbf1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <EditNoteIcon sx={{ color: TEAL }} />
            </Box>
            <Typography variant="h6" fontWeight={700}>
              <FormattedMessage module="claimguard" id={titleId || "claimguard.modal.title"} />
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "#64748b", mb: 2 }}>
            <FormattedMessage module="claimguard" id="claimguard.modal.hint" />
          </Typography>
          <TextField
            autoFocus
            multiline
            minRows={4}
            fullWidth
            value={reason}
            onChange={(e) => this.setState({ reason: e.target.value })}
            placeholder="Verified with the clinic via phone; surgery was legitimate due to an emergency referral."
            label={<FormattedMessage module="claimguard" id="claimguard.modal.reason" />}
            sx={{
              "& .MuiOutlinedInput-root": { borderRadius: 2 },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={this.handleClose} sx={{ textTransform: "none", fontWeight: 600, color: "#64748b" }}>
            <FormattedMessage module="claimguard" id="claimguard.modal.cancel" />
          </Button>
          <Button
            variant="contained"
            disabled={!reason.trim() || submitting}
            onClick={this.handleConfirm}
            sx={{
              bgcolor: TEAL,
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2,
              px: 3,
              "&:hover": { bgcolor: "#0d9488" },
            }}
          >
            <FormattedMessage module="claimguard" id="claimguard.modal.confirm" />
          </Button>
        </DialogActions>
      </Dialog>
    );
  }
}

export default OverrideModal;
