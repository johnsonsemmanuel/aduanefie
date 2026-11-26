import { AppBarStyle } from "./NavBar.style";

import { NoSsr, useMediaQuery } from "@mui/material";
import { Box } from "@mui/system";
import { useSelector } from "react-redux";
import NewNavBar from "./new-navbar/NewNavBar";
import useGetZoneId from "api-manage/hooks/react-query/google-api/useGetZone";
import { useEffect, useRef, useState } from "react";
import { MOBILE_LAYOUT_MEDIA_QUERY } from "utils/breakpoints";

const HeaderComponent = ({
  configData: propConfigData,
  position = "fixed",
}) => {
  const { configData: reduxConfigData } = useSelector(
    (state) => state.configData
  );
  const configData =
    propConfigData && Object.keys(propConfigData).length > 0
      ? propConfigData
      : reduxConfigData;

  const isSmall = useMediaQuery(MOBILE_LAYOUT_MEDIA_QUERY);
  const headerContentRef = useRef(null);
  useEffect(() => {
    const element = headerContentRef.current;
    if (!element) return;
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty(
        "--marketplace-header-height",
        `${element.getBoundingClientRect().height}px`
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--marketplace-header-height");
    };
  }, []);

  const [currentLocation] = useState(() => {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("currentLatLng");
    try {
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });

  const { data: zoneData } = useGetZoneId(currentLocation, !!currentLocation);

  // ✅ store zoneid when received
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (zoneData?.zone_id) {
      localStorage.setItem("zoneid", zoneData.zone_id);
    }
  }, [zoneData]);

  return (
    <AppBarStyle position={position} scrolling={false} isSmall={isSmall}>
      <Box ref={headerContentRef} sx={{ width: "100%" }}>
        <NoSsr>
          <NewNavBar configData={configData} />
        </NoSsr>
      </Box>
    </AppBarStyle>
  );
};

export default HeaderComponent;
