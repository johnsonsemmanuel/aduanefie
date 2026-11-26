import { LandingLayout } from "components/layout/LandingLayout";
import LandingPage from "../src/components/landing-page";
import CssBaseline from "@mui/material/CssBaseline";
import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setConfigData, setLandingPageData } from "redux/slices/configData";
import Router from "next/router";
import SEO from "../src/components/seo";
import DynamicFavicon from "../src/components/favicon/DynamicFavicon";
import useGetLandingPage from "../src/api-manage/hooks/react-query/useGetLandingPage";
import { RTL } from "components/rtl";
import { checkMaintenanceMode } from "../src/utils/serverSidePropsHelper";
import { getApiContent } from "../src/api-manage/getApiContent";

const Welcome = (props) => {
  const { configData, landingPageData } = props;
  const { data } = useGetLandingPage(landingPageData);
  const effectiveLandingData = data || landingPageData;
  const dispatch = useDispatch();
  // getServerSideProps already fetched /api/v1/config and handed it to us as
  // `configData`. Refetching it client-side duplicated a 169-key payload on
  // every landing page load for data we already had, so seed redux from the
  // SSR props instead.
  useEffect(() => {
    if (effectiveLandingData) {
      dispatch(setLandingPageData(effectiveLandingData));
    }
    if (configData) {
      if (Array.isArray(configData) && configData.length === 0) {
        Router.push("/404");
      } else {
        dispatch(setConfigData(configData));
      }
    }
  }, [configData, effectiveLandingData, dispatch]);
  return (
    <>
      <CssBaseline />
      <DynamicFavicon configData={configData} />
      <SEO
        image={landingPageData?.meta_image || configData?.fav_icon_full_url}
        businessName={configData?.business_name}
        configData={configData}
        title={landingPageData?.meta_title || configData?.business_name}
        description={
          landingPageData?.meta_description || configData?.meta_description
        }
      />
      {effectiveLandingData && (
        <LandingLayout configData={configData} landingPageData={effectiveLandingData}>
          <LandingPage configData={configData} landingPageData={effectiveLandingData} />
        </LandingLayout>
      )}
    </>
  );
};
export default Welcome;
export const getServerSideProps = async (context) => {
  const { req, res } = context;
  const language = req.cookies.languageSetting;

  // Both public payloads are independent; avoid an extra network waterfall.
  const apiBase = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  const headers = {
    "X-software-id": 33571750,
    "X-server": "server",
    "X-localization": language || "en",
    origin: process.env.NEXT_CLIENT_HOST_URL,
  };
  const [configPayload, landingPayload] = await Promise.all(
    ["config", "react-landing-page"].map(async endpoint => {
      const response = await fetch(`${apiBase}/api/v1/${endpoint}`, { headers });
      if (!response.ok) throw new Error(`Unable to load ${endpoint}: ${response.status}`);
      return response.json();
    }),
  );
  const config = getApiContent(configPayload);
  const landingPageData = getApiContent(landingPayload) ?? null;
  if (checkMaintenanceMode(config)) {
    return { redirect: { destination: "/maintainance", permanent: false } };
  }

  // Set cache control headers for 1 hour (3600 seconds)
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate",
  );

  return {
    props: {
      configData: config,
      landingPageData: landingPageData,
    },
  };
};
