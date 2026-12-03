import React, { useState } from "react";
import dynamic from "next/dynamic";
import CssBaseline from "@mui/material/CssBaseline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import MainLayout from "../../src/components/layout/MainLayout";
import SimpleMobileHeader from "components/common/SimpleMobileHeader";
import MarketNavigation from "components/common/MarketNavigation";
import CustomContainer from "../../src/components/container";
import SEO from "../../src/components/seo";
import { processMetadata } from "utils/fetchPageMetaData";
import { getCommonServerSideProps } from "utils/serverSidePropsHelper";
const TradeRfqSection = dynamic(() => import("components/trade/TradeRfqSection"));
import { isFeatureTransactionEnabled } from "utils/featureFlags";

const TradeHub = ({ configData, metaData }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [requestsOpen, setRequestsOpen] = useState(false);
  // Preserve commodity deep links and the existing RFQ anchor.
  const requested = Boolean(router.query.commodity || router.query.unit || router.asPath.includes("#rfq"));
  const expanded = requestsOpen || requested;
  const rfqsEnabled = isFeatureTransactionEnabled(configData, "rfq_new_commitments");
  const metadata = processMetadata(metaData, {
    title: `Cross Border - ${configData?.business_name}`,
    description: "Explore African agricultural trade routes and sourcing requests.",
    image: configData?.logo_full_url,
  });
  if (!configData) return <div>{t("Configuration data is not available")}</div>;
  return (
    <>
      <CssBaseline />
      <SEO title={metadata.title} description={metadata.description} image={metadata.image} configData={configData} />
      <MainLayout configData={configData}>
        <SimpleMobileHeader title="Cross Border" />
        <CustomContainer>
          <Box sx={{ py: { xs: 2, md: 3 }, maxWidth: 1040, mx: "auto" }}>
            <MarketNavigation active="cross-border" />
            <Box component="header" sx={{ mb: 3 }}>
              <Typography component="h1" sx={{ fontSize: { xs: 28, md: 36 }, fontWeight: 700, lineHeight: 1.2 }}>{t("Cross Border")}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 660 }}>{t("Explore trade routes and source agricultural produce across Africa.")}</Typography>
            </Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              {t(rfqsEnabled ? "Confirm supplier, delivery and compliance terms before committing." : "New sourcing requests and quote awards are paused. Existing requests remain available to view.")}
            </Alert>
            <Box sx={{ p: { xs: 2, md: 3 }, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "background.paper", mb: 2 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between" alignItems={{ sm: "center" }}>
                <Box>
                  <Typography component="h2" variant="h6">{t("Plan your trade route")}</Typography>
                  <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>{t("Explore regional markets, freight lanes and delivery information.")}</Typography>
                </Box>
                <Button component={Link} href="/trade/blocs" variant="contained" sx={{ minHeight: 44, flexShrink: 0 }}>{t("Explore trade routes")}</Button>
              </Stack>
            </Box>
            <Accordion expanded={expanded} onChange={(_, open) => { setRequestsOpen(open); if (!open && requested) router.replace("/trade", undefined, { shallow: true }); }} disableGutters elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: "8px !important", "&:before": { display: "none" } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="sourcing-panel" id="sourcing-heading" sx={{ minHeight: 72, px: { xs: 2, md: 3 } }}>
                <Box>
                  <Typography component="h2" variant="h6">{t("Sourcing requests")}</Typography>
                  <Typography color="text.secondary" variant="body2">{t(rfqsEnabled ? "Manage requests and supplier quotes." : "View request history and supplier quotes.")}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails id="sourcing-panel" sx={{ px: { xs: 2, md: 3 } }}>
                {expanded && <TradeRfqSection />}
              </AccordionDetails>
            </Accordion>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 3 }}>
              {t("Buying within your country?")} {" "}
              <Link href="/home?module=2">{t("Browse bulk produce")}</Link>
            </Typography>
          </Box>
        </CustomContainer>
      </MainLayout>
    </>
  );
};
export default TradeHub;
export const getServerSideProps = async (context) => getCommonServerSideProps(context, "trade_page");
