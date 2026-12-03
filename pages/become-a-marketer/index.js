import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CssBaseline,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CustomContainer from "components/container";
import WelcomeHeader from "components/landing-page/WelcomeHeader";
import SEO from "components/seo";
import MainApi from "api-manage/MainApi";
import { getCommonServerSideProps } from "utils/serverSidePropsHelper";
import { useDispatch } from "react-redux";
import { useGetConfigData } from "api-manage/hooks/useGetConfigData";
import { setConfigData } from "redux/slices/configData";
import toast from "react-hot-toast";
import {
  getCountryOptions,
  getMarketProfile,
  normalizeCountry,
} from "utils/marketProfiles";

// The server enforces the same limit before it issues a manual-entry token.
const MAX_VERIFICATION_ATTEMPTS = 3;

const GHANA_REGIONS = [
  "Greater Accra",
  "Ashanti",
  "Eastern",
  "Central",
  "Western",
  "Western North",
  "Volta",
  "Oti",
  "Bono",
  "Bono East",
  "Ahafo",
  "Northern",
  "Savannah",
  "North East",
  "Upper East",
  "Upper West",
];

const BecomeAMarketerPage = ({ configData }) => {
  const dispatch = useDispatch();
  const { data: dataConfig, refetch: configRefetch } = useGetConfigData();

  useEffect(() => {
    if (configData) dispatch(setConfigData(configData));
    else configRefetch();
  }, [configData, configRefetch, dispatch]);

  useEffect(() => {
    if (dataConfig) dispatch(setConfigData(dataConfig));
  }, [dataConfig, dispatch]);

  const effectiveConfig = configData || dataConfig;
  const countryOptions = getCountryOptions().filter((country) => country.value === "GH");

  const [submitting, setSubmitting] = useState(false);
  const [verifyingPayout, setVerifyingPayout] = useState(false);
  const [verification, setVerification] = useState({
    token: "",
    name: "",
    attempts: 0,
    manualAllowed: false,
  });
  const [submittedMsg, setSubmittedMsg] = useState("");
  const [form, setForm] = useState({
    country: "GH",
    full_name: "",
    email: "",
    phone: "",
    region: "Greater Accra",
    district: "",
    momo_network: "MTN",
    experience_notes: "",
  });

  const marketProfile = getMarketProfile(form.country);
  const usesGhanaRegions = marketProfile?.address?.location_dataset === "ghana";
  const regionLabel = marketProfile?.address?.region_label || "Region / State";
  const districtLabel = marketProfile?.address?.district_label || "District / Town";
  const payoutNetworks = marketProfile?.payouts?.networks || ["MTN"];
  const phoneExample = marketProfile?.phone?.example || "0241234567";
  const phoneDialCode = marketProfile?.phone?.dial_code || "+233";

  const handleCountryChange = (country) => {
    const profile = getMarketProfile(country);
    setVerification({ token: "", name: "", attempts: 0, manualAllowed: false });
    setForm((current) => ({
      ...current,
      country,
      region: profile?.address?.location_dataset === "ghana" ? "Greater Accra" : "",
      district: "",
      momo_network: profile?.payouts?.networks?.[0] || "",
    }));
  };

  const handleVerifyPhoneName = async () => {
    const cleanPhone = form.phone.trim();
    if (cleanPhone.length < 9) {
      toast.error("Enter a valid mobile money number first.");
      return;
    }
    setVerifyingPayout(true);
    try {
      const { data } = await MainApi.post("/api/v1/marketer-applications/verify-payout", {
        account_number: cleanPhone,
        momo_network: form.momo_network || "MTN",
      });
      const name = data?.account_name;
      if (data?.verified && name && data?.token) {
        setVerification({
          token: data.token,
          name,
          attempts: Number(data.attempts || 0),
          manualAllowed: false,
        });
        setForm((prev) => ({ ...prev, full_name: name }));
        toast.success(`Account name matched: ${name}`);
      } else {
        toast.error(data?.message || "Could not verify this number.");
      }
    } catch (err) {
      const response = err?.response?.data || {};
      const attempts = Number(response.attempts || 0);
      const manualAllowed = Boolean(response.manual_allowed);
      const token = response.token || "";
      setVerification((prev) => ({
        ...prev,
        attempts,
        manualAllowed,
        token: token || prev.token,
      }));
      if (manualAllowed && token) {
        toast.error("Verification was not successful after 3 attempts. You can now enter your name manually.");
      } else {
        toast.error(response.message || "Could not verify this number.");
      }
    } finally {
      setVerifyingPayout(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!verification.token) {
      toast.error("Match your payout account name before applying.");
      return;
    }
    if (verification.manualAllowed && !form.full_name.trim()) {
      toast.error("Enter your name to continue.");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Enter your email address.");
      return;
    }

    setSubmitting(true);
    setSubmittedMsg("");
    try {
      // The name and payout number are server-owned from the verification
      // proof. Only a manually unlocked name is sent by the browser.
      const payload = {
        country: form.country,
        country_code: form.country,
        email: form.email.trim(),
        region: form.region,
        district: form.district,
        momo_network: form.momo_network,
        experience_notes: form.experience_notes,
        verification_token: verification.token,
      };
      if (verification.manualAllowed) payload.full_name = form.full_name.trim();

      const { data } = await MainApi.post("/api/v1/marketer-applications", payload);
      const msg = data?.message || "Application submitted!";
      setSubmittedMsg(msg);
      toast.success(msg);
      setVerification({ token: "", name: "", attempts: 0, manualAllowed: false });
      setForm({
        country: form.country,
        full_name: "",
        email: "",
        phone: "",
        region: form.region,
        district: "",
        momo_network: form.momo_network,
        experience_notes: "",
      });
    } catch (err) {
      const msg =
        err?.response?.data?.errors?.[0]?.message ||
        err?.response?.data?.message ||
        "Could not submit application. Please check your details.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <CssBaseline />
      <SEO
        title={`Become a Regional Marketer | ${effectiveConfig?.business_name || "Aduanefie"}`}
        businessName={effectiveConfig?.business_name}
        configData={effectiveConfig}
      />
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
        <WelcomeHeader configData={effectiveConfig} />
        <CustomContainer>
          <Box component="main" sx={{ maxWidth: 760, mx: "auto", pt: { xs: 2, md: 3 }, pb: { xs: 4, md: 6 } }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, md: 3 },
                borderRadius: "16px",
                bgcolor: (theme) => theme.palette.primary.deep || "#67513A",
                color: "#FFFFFF",
                mb: 2.5,
              }}
            >
              <Typography component="h1" variant="h4" sx={{ fontWeight: 700, fontSize: { xs: "1.35rem", md: "1.8rem" }, mb: 0.5 }}>
                Become a Regional Marketer
              </Typography>
              <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.9)", maxWidth: 560 }}>
                Help farmers join Aduanefie and support field visits in your region.
              </Typography>
              <Button component="a" href="https://admin.aduanefie.com/marketer-login" variant="outlined" sx={{ mt: 2, minHeight: 44, bgcolor: "background.paper", color: "text.primary", borderColor: "divider", "&:hover": { bgcolor: "background.default" } }}>Already a marketer? Sign in</Button>
            </Paper>

            <Box sx={{ maxWidth: 680, mx: "auto" }}>
                <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: "14px" }}>
                  <Typography component="h2" variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Partner Application
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                    Match your payout account name, then submit your details for review.
                  </Typography>

                  {submittedMsg && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                      {submittedMsg}
                    </Alert>
                  )}

                  <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={1.5}>
                      <TextField
                        select
                        required
                        fullWidth
                        size="small"
                        label="Country"
                        helperText="Marketer applications currently support Ghana."
                        value={form.country}
                        onChange={(e) => handleCountryChange(e.target.value)}
                      >
                        {countryOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        required={verification.manualAllowed}
                        fullWidth
                        size="small"
                        label={verification.manualAllowed ? "Full Name (entered manually)" : "Account holder name"}
                        disabled={!verification.manualAllowed}
                        helperText={
                          verification.manualAllowed
                            ? "Enter your name; the checked account will be used for payout."
                            : "Check your payout account to fill this automatically."
                        }
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      />
                      {verification.manualAllowed && (
                        <Alert severity="info" sx={{ mb: 1 }}>
                          Verification was not successful after {MAX_VERIFICATION_ATTEMPTS} attempts. You can now enter your name manually.
                        </Alert>
                      )}
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        <TextField
                          required
                          fullWidth
                          size="small"
                          type="email"
                          label="Email Address"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                        <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ width: "100%" }}>
                          <TextField
                            required
                            fullWidth
                            size="small"
                            label="Phone Number (MoMo / SMS)"
                            placeholder={phoneExample}
                            helperText={
                              verification.name
                                ? `Account name matched: ${verification.name}`
                                : verification.attempts > 0 && !verification.manualAllowed
                                  ? `${MAX_VERIFICATION_ATTEMPTS - verification.attempts} verification attempt(s) remaining.`
                                  : `${phoneDialCode} mobile number`
                            }
                            disabled={Boolean(verification.token)}
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          />
                          <Button
                            type="button"
                            variant="outlined"
                            size="small"
                            disabled={verifyingPayout || Boolean(verification.token) || form.phone.trim().length < 9}
                            onClick={handleVerifyPhoneName}
                            sx={{ whiteSpace: "nowrap", minHeight: "44px", flexShrink: 0 }}
                          >
                            {verifyingPayout ? "Checking..." : verification.token ? "Checked" : "Check name"}
                          </Button>
                        </Stack>
                      </Stack>
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        {usesGhanaRegions ? (
                          <TextField
                            select
                            required
                            fullWidth
                            size="small"
                            label={regionLabel}
                            value={form.region}
                            onChange={(e) => setForm({ ...form, region: e.target.value })}
                          >
                            {GHANA_REGIONS.map((r) => (
                              <MenuItem key={r} value={r}>
                                {r}
                              </MenuItem>
                            ))}
                          </TextField>
                        ) : (
                          <TextField
                            required
                            fullWidth
                            size="small"
                            label={regionLabel}
                            value={form.region}
                            onChange={(e) => setForm({ ...form, region: e.target.value })}
                          />
                        )}
                        <TextField
                          fullWidth
                          size="small"
                          label={districtLabel}
                          value={form.district}
                          onChange={(e) => setForm({ ...form, district: e.target.value })}
                        />
                      </Stack>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        label="Preferred Payout Network"
                        disabled={Boolean(verification.token)}
                        value={form.momo_network}
                        onChange={(e) => setForm({ ...form, momo_network: e.target.value })}
                      >
                        {payoutNetworks.map((net) => (
                          <MenuItem key={net} value={net}>
                            {net}
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        fullWidth
                        size="small"
                        multiline
                        rows={3}
                        label="Field / Farming Network Experience (optional)"
                        placeholder="Tell us about your community, farmer cooperatives, or sales experience..."
                        value={form.experience_notes}
                        onChange={(e) => setForm({ ...form, experience_notes: e.target.value })}
                      />
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={submitting || !verification.token}
                        sx={{ py: 1.1, fontWeight: 700, borderRadius: "10px" }}
                      >
                        {submitting ? "Submitting..." : "Submit Application"}
                      </Button>
                    </Stack>
                  </Box>
                </Paper>
            </Box>
          </Box>
        </CustomContainer>
      </Box>
    </>
  );
};

export const getServerSideProps = getCommonServerSideProps;
export default BecomeAMarketerPage;
