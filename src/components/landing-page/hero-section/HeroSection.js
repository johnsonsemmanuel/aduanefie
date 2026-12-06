import { alpha, Box, Typography, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import CustomContainer from "components/container";
import DollarSignHighlighter from "components/DollarSignHighlighter";
import MarketEntryActions from "../MarketEntryActions";
import dynamic from "next/dynamic";

const HeroLocationForm = dynamic(() => import("./HeroLocationForm"));

export default function HeroSection({ landingPageDataheroSection: content }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [currentAddress, setCurrentAddress] = useState("");
  const [locationVerified, setLocationVerified] = useState(false);
  useEffect(() => {
    const address = localStorage.getItem("location") || "";
    const zoneId = localStorage.getItem("zoneid");
    const locationWasVerified = document.cookie
      .split(";")
      .some((cookie) => cookie.trim() === "aduanefie_location_set=1");
    setCurrentAddress(address);
    setLocationVerified(
      Boolean(
        address &&
          locationWasVerified &&
          zoneId &&
          zoneId !== "null" &&
          zoneId !== "undefined"
      )
    );
  }, []);
  const title =
    content?.header_title && content.header_title !== "$Your e-Commerce!$"
      ? content.header_title
      : "Fresh produce. Stronger connections.";
  const description =
    content?.header_sub_title &&
    content.header_sub_title !== "Venture Starts Here"
      ? content.header_sub_title
      : "Shop nearby farms, buy wholesale, and explore agricultural trade across Africa.";
  return (
    <CustomContainer>
      <Box
        sx={{
          mt: { xs: 2, md: 3 },
          position: "relative",
          borderRadius: 3,
          background: (theme) =>
            `radial-gradient(ellipse at top left, ${alpha(
              theme.palette.primary.main,
              0.12
            )}, transparent 65%)`,
          p: { xs: 0, md: 3 },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.15fr 1fr" },
            alignItems: "stretch",
            gap: { xs: 2, md: 4 },
          }}
        >
          <Box>
            <Box
              component="section"
              aria-labelledby="welcome-title"
              sx={{
                pt: { xs: 2, md: 1 },
                pb: 1,
                px: { xs: 2, md: 0 },
                maxWidth: 760,
              }}
            >
              <Typography
                component="p"
                sx={{
                  color: "text.primary",
                  fontWeight: 700,
                  fontSize: 14,
                  mb: 1.5,
                }}
              >
                {t("Aduanefie agricultural marketplace")}
              </Typography>
              <Typography
                component="h1"
                id="welcome-title"
                sx={{
                  fontSize: { xs: 30, sm: 38, md: 48 },
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.025em",
                  color: "text.primary",
                  mb: 2,
                }}
              >
                <DollarSignHighlighter
                  theme={theme}
                  text={t(title.replace(/\$/g, ""))}
                />
              </Typography>
              <Typography
                component="p"
                sx={{
                  fontSize: { xs: 16, md: 18 },
                  lineHeight: 1.65,
                  color: "text.secondary",
                  maxWidth: 660,
                }}
              >
                {t(description)}
              </Typography>
            </Box>
            <Box
              component="section"
              aria-labelledby="welcome-location-title"
              sx={{
                mt: 2,
                mb: 1,
                p: { xs: 2, md: 3 },
                maxWidth: 760,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                bgcolor: "background.paper",
              }}
            >
              <Typography
                component="h2"
                id="welcome-location-title"
                sx={{ fontSize: 18, fontWeight: 700, mb: 0.75 }}
              >
                {t("Choose your location")}
              </Typography>
              <Typography
                sx={{
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: "text.secondary",
                  mb: 1,
                }}
              >
                {t("Check nearby markets and delivery availability.")}
              </Typography>
              {currentAddress && (
                <Typography sx={{ fontSize: 14, color: "text.primary", mb: 1 }}>
                  {t("Current location")}: {currentAddress}
                </Typography>
              )}
              <HeroLocationForm
                onLocationSaved={(address, verified = false) => {
                  setCurrentAddress(address);
                  setLocationVerified(Boolean(address && verified));
                }}
              />
            </Box>
          </Box>
          <Box
            component="picture"
            sx={{
              display: "block",
              overflow: "hidden",
              borderRadius: 3,
              minHeight: { xs: 180, md: 420 },
              height: { xs: 180, md: "100%" },
              position: "relative",
              bgcolor: "background.paper",
            }}
          >
            <source
              media="(max-width: 600px)"
              srcSet="/images/welcome/harvest-market-mobile.webp"
            />
            <Box
              component="img"
              src="/images/welcome/harvest-market.webp"
              alt="Freshly harvested vegetables, maize and yams in market baskets"
              width={1672}
              height={941}
              decoding="async"
              fetchPriority="high"
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                position: { md: "absolute" },
                inset: 0,
              }}
            />
          </Box>
        </Box>
      </Box>
      {locationVerified && <MarketEntryActions />}
    </CustomContainer>
  );
}
