import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import {
  useApplyForTradeBuyerAccess,
  useGetTradeBuyerAccess,
} from "api-manage/hooks/react-query/trade/useTradeAccess";

const INITIAL_APPLICATION = {
  applicant_name: "",
  organization_name: "",
  country_of_operation: "",
  contact_phone: "",
  contact_email: "",
  business_type: "",
  tax_or_reg_number: "",
  estimated_volume: "",
  target_commodities: "",
  intended_destinations: "",
  sourcing_notes: "",
};

const splitList = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const TradeBuyerAccessPanel = () => {
  const { t } = useTranslation();
  const accessQuery = useGetTradeBuyerAccess();
  const application = useApplyForTradeBuyerAccess();
  const [form, setForm] = useState(INITIAL_APPLICATION);
  const [businessDocument, setBusinessDocument] = useState(null);

  const status = accessQuery.data;
  const isRejected = status?.status === "rejected";
  const isPending = ["pending", "under_review"].includes(status?.status);
  const authRequired = accessQuery.error?.response?.status === 401;

  useEffect(() => {
    if (!isRejected) return;
    setForm({
      ...INITIAL_APPLICATION,
      applicant_name: status.applicant_name || "",
      organization_name: status.organization_name || "",
      country_of_operation: status.country_of_operation || "",
      contact_phone: status.contact_phone || "",
      contact_email: status.contact_email || "",
      business_type: status.business_type || "",
      tax_or_reg_number: status.tax_or_reg_number || "",
      estimated_volume: status.estimated_volume || "",
      target_commodities: (status.target_commodities || []).join(", "),
      intended_destinations: (status.intended_destinations || []).join(", "),
      sourcing_notes: status.sourcing_notes || "",
    });
  }, [isRejected, status]);

  const submitApplication = (event) => {
    event.preventDefault();
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === "target_commodities" || key === "intended_destinations") return;
      if (value) payload.append(key, value);
    });
    splitList(form.target_commodities).forEach((value) =>
      payload.append("target_commodities[]", value)
    );
    splitList(form.intended_destinations).forEach((value) =>
      payload.append("intended_destinations[]", value)
    );
    if (businessDocument) {
      payload.append("business_registration_document", businessDocument);
    }

    application.mutate(
      payload,
      {
        onSuccess: () => {
          setForm(INITIAL_APPLICATION);
          setBusinessDocument(null);
        },
      }
    );
  };

  if (accessQuery.isLoading) {
    return (
      <Typography color="text.secondary">
        {t("Checking trade buyer access...")}
      </Typography>
    );
  }

  if (accessQuery.isError && authRequired) {
    return (
      <Alert severity="info">
        {t("Sign in to apply for trade buyer access. Use the account menu to sign in, then refresh this section.")}
        <Button size="small" onClick={() => accessQuery.refetch()} sx={{ ml: 1 }}>
          {t("Refresh")}
        </Button>
      </Alert>
    );
  }

  if (accessQuery.isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button size="small" onClick={() => accessQuery.refetch()}>
            {t("Retry")}
          </Button>
        }
      >
        {t("Trade access status could not be loaded.")}
      </Alert>
    );
  }

  if (status?.status === "approved" && !status?.can_create_rfqs) {
    return (
      <Alert severity="success">
        {t("Your trade buyer access is approved. New RFQ commitments are temporarily paused while the fulfilment workflow is finalized.")}
      </Alert>
    );
  }

  if (isPending) {
    return (
      <Alert severity="info">
        {status.message || t("Your trade buyer application is under review.")}
      </Alert>
    );
  }

  if (status?.status === "revoked") {
    return (
      <Alert severity="error">
        {status.message || t("Trade buyer access has been revoked. Contact trade operations for assistance.")}
      </Alert>
    );
  }

  if (!status?.can_apply && !isRejected) {
    return (
      <Alert severity="info">
        {t("Trade buyer applications are temporarily closed. Please check back later.")}
      </Alert>
    );
  }

  return (
    <Stack spacing={2}>
      {isRejected && (
        <Alert severity="warning">
          {status.message || t("Your application was not approved. Update your details and resubmit.")}
        </Alert>
      )}
      {application.isError && (
        <Alert severity="error">
          {application.error?.response?.data?.message ||
            t("Your application could not be submitted. Please try again.")}
        </Alert>
      )}
      <Box component="form" onSubmit={submitApplication}>
        <Typography sx={{ fontWeight: 700, fontSize: "16px", mb: 0.75 }}>
          {isRejected ? t("Update Trade Buyer Application") : t("Apply for Trade Buyer Access")}
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: "13px", mb: 2 }}>
          {t("Trade access is reviewed before buyers can post cross-border RFQs or accept quotes. Consumer and domestic wholesale purchases are not affected.")}
        </Typography>
        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              required
              label={t("Applicant Name")}
              value={form.applicant_name}
              onChange={(event) => setForm({ ...form, applicant_name: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label={t("Business / Cooperative Name")}
              value={form.organization_name}
              onChange={(event) => setForm({ ...form, organization_name: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              required
              label={t("Country of Operation")}
              value={form.country_of_operation}
              onChange={(event) => setForm({ ...form, country_of_operation: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              required
              label={t("Phone / WhatsApp")}
              value={form.contact_phone}
              onChange={(event) => setForm({ ...form, contact_phone: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              type="email"
              label={t("Contact Email")}
              value={form.contact_email}
              onChange={(event) => setForm({ ...form, contact_email: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label={t("Business Type")}
              value={form.business_type}
              onChange={(event) => setForm({ ...form, business_type: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label={t("Business Registration / Tax Number")}
              value={form.tax_or_reg_number}
              onChange={(event) => setForm({ ...form, tax_or_reg_number: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label={t("Estimated Annual Volume")}
              value={form.estimated_volume}
              onChange={(event) => setForm({ ...form, estimated_volume: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label={t("Target Commodities")}
              helperText={t("Separate multiple items with commas")}
              value={form.target_commodities}
              onChange={(event) => setForm({ ...form, target_commodities: event.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label={t("Intended Destination Countries")}
              helperText={t("Separate multiple countries with commas")}
              value={form.intended_destinations}
              onChange={(event) => setForm({ ...form, intended_destinations: event.target.value })}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              multiline
              minRows={2}
              label={t("Sourcing Requirements / Notes")}
              value={form.sourcing_notes}
              onChange={(event) => setForm({ ...form, sourcing_notes: event.target.value })}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              size="small"
              type="file"
              label={t("Business Registration Evidence")}
              InputLabelProps={{ shrink: true }}
              inputProps={{ accept: ".pdf,.jpg,.jpeg,.png" }}
              required={Boolean(form.organization_name)}
              onChange={(event) => setBusinessDocument(event.target.files?.[0] || null)}
              helperText={t("Required for registered businesses. PDF, JPG or PNG up to 10 MB. Bank statements are not required for standard trade access.")}
            />
          </Grid>
          <Grid item xs={12}>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={application.isLoading}
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              {application.isLoading ? t("Submitting...") : t("Submit for Review")}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Stack>
  );
};

export default TradeBuyerAccessPanel;
