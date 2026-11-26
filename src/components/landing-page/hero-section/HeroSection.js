import { Box, Typography, useTheme } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import CustomContainer from "components/container";
import DollarSignHighlighter from "components/DollarSignHighlighter";
import MarketEntryActions from "../MarketEntryActions";
import dynamic from "next/dynamic";

const HeroTitleSection = dynamic(() => import("./HeroTitleSection"));

export default function HeroSection({ landingPageDataheroSection: content }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [locationOpen, setLocationOpen] = useState(false);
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
        component="section"
        aria-labelledby="welcome-title"
        sx={{ pt: { xs: 4, md: 7 }, pb: 1, maxWidth: 760 }}
      >
        <Typography
          component="p"
          sx={{ color: "primary.main", fontWeight: 700, fontSize: 14, mb: 1.5 }}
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
          <DollarSignHighlighter theme={theme} text={title} />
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
          {description}
        </Typography>
      </Box>
      <MarketEntryActions />
      <Box
        component="details"
        onToggle={(event) => setLocationOpen(event.currentTarget.open)}
        sx={{
          mb: 4,
          p: { xs: 2, md: 3 },
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          bgcolor: "background.paper",
          "& summary": {
            cursor: "pointer",
            fontWeight: 600,
            minHeight: 44,
            display: "list-item",
            alignContent: "center",
            color: "text.primary",
          },
          "& summary:focus-visible": {
            outline: "2px solid",
            outlineColor: "primary.main",
            outlineOffset: 4,
          },
        }}
      >
        <Box component="summary">{t("Check delivery availability")}</Box>
        <Typography
          sx={{
            mt: 1,
            mb: 2,
            fontSize: 15,
            lineHeight: 1.6,
            color: "text.secondary",
          }}
        >
          {t(
            "You can browse first. Choose your delivery location when you need to check nearby markets."
          )}
        </Typography>
        {locationOpen && <HeroTitleSection landingPageData={content} />}
      </Box>
    </CustomContainer>
  );
}
