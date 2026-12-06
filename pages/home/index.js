import { Box, Button, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import MarketNavigation from "components/common/MarketNavigation";
import CustomContainer from "components/container";
import { getMarketGroup } from "utils/marketplaceGroups";
import CssBaseline from "@mui/material/CssBaseline";
import Router from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setConfigData } from "redux/slices/configData";
import AiChatBotLauncher from "../../src/components/ai-chatbot/AiChatBotLauncher";
import MainLayout from "../../src/components/layout/MainLayout";
import ModuleWiseLayout from "../../src/components/module-wise-layout";
import ZoneGuard from "../../src/components/route-guard/ZoneGuard";
import SEO from "../../src/components/seo";
import useGetLandingPage from "../../src/api-manage/hooks/react-query/useGetLandingPage";
import { getCommonServerSideProps } from "utils/serverSidePropsHelper";
import { processMetadata } from "utils/fetchPageMetaData";
import { ModuleTypes } from "helper-functions/moduleTypes";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { useRouter } from "next/router";

const Home = ({ metaData, configData }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useDispatch();
  //const { data: dataConfig, refetch: configRefetch } = useGetConfigData();
  const { data: dataLanding, refetch: refetchLanding } = useGetLandingPage();
  const selectedModule = useSelector(
    (state) => state.utilsData?.selectedModule,
  );
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);
  const requestedModule = router.query.module ?? router.query.module_id;
  const routeRequestsBulk =
    requestedModule !== undefined &&
    ( ["2", "4"].includes(String(requestedModule)) ||
      /wholesale|bulk|equipment|machinery/i.test(String(requestedModule)) );
  const activeMarket = requestedModule
    ? routeRequestsBulk
      ? "bulk"
      : "nearby"
    : hasMounted
      ? getMarketGroup(selectedModule)
      : "nearby";
  // Start from the same value on the server and the first client render;
  // redux-persist may restore a different module immediately in the browser.
  const [currentModuleType, setCurrentModuleType] = useState(null);
  useEffect(() => {
    setCurrentModuleType(selectedModule?.module_type ?? getCurrentModuleType() ?? null);
  }, [selectedModule?.module_type]);
  const isRideModule = currentModuleType === ModuleTypes.RIDE;
  const isServiceModule = currentModuleType === ModuleTypes.SERVICE;

  const [happyHourActive, setHappyHourActive] = useState(false);
  const handleHappyHourActiveChange = useCallback(
    (active) => setHappyHourActive(active),
    [],
  );

  const metadata = processMetadata(metaData, {
    title: `Home - ${configData?.business_name}`,
    description: metaData?.description || "",
    image: `${metaData?.image || configData?.logo_full_url}`,
    robotsMeta: metaData?.robotsMeta || "",
  });

  useEffect(() => {
    if (configData && configData.length === 0) {
      Router.push("/404");
    }
  }, [configData]);

  return (
    <>
      <CssBaseline />
      {configData && (
        <SEO
          title={metadata.title}
          description={metadata.description}
          image={metadata.image}
          robotsMeta={metadata.robotsMeta}
          configData={configData}
        />
      )}

      <MainLayout
        configData={configData}
        landingPageData={dataLanding}
        onHappyHourActiveChange={handleHappyHourActiveChange}
      >
        {!isRideModule && !isServiceModule && (
          <CustomContainer>
            <Box sx={{ pt: 2 }}>
              <MarketNavigation active={activeMarket} />
              {activeMarket === "bulk" && (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 2 }}>
                  <Typography component="h1" sx={{ fontSize: { xs: 24, md: 32 }, fontWeight: 700 }}>{t("Bulk")}</Typography>
                  <Stack direction="row" spacing={1}>
                    <Button component={Link} href="/home?module=4" variant="outlined" aria-current={(requestedModule ? String(requestedModule) : hasMounted ? String(selectedModule?.id) : "") === "4" ? "page" : undefined} sx={{ minHeight: 44 }}>{t("Farm equipment")}</Button>
                    <Button component={Link} href="/group-buys" sx={{ minHeight: 44 }}>{t("Group buys")}</Button>
                  </Stack>
                </Stack>
              )}
            </Box>
          </CustomContainer>
        )}
        <ModuleWiseLayout
          configData={configData}
          landingPageData={dataLanding}
        />
      </MainLayout>
      {!isRideModule && (
        <AiChatBotLauncher happyHourBannerActive={happyHourActive} />
      )}
    </>
  );
};

export default Home;
export const getServerSideProps = async (context) => {
  return await getCommonServerSideProps(context, "home_page");
};
Home.getLayout = (page) => <ZoneGuard>{page}</ZoneGuard>;
