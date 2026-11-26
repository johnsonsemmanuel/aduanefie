import React, { useEffect, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { MOBILE_BOTTOM_NAV_HEIGHT } from "utils/mobileBottomNav";
import { DESKTOP_LAYOUT_MEDIA_QUERY } from "utils/breakpoints";

export default function CookiesConsent({ text }) {
  const [showConsent, setShowConsent] = useState(false);
  const { t } = useTranslation();
  useEffect(() => {
    const saved = window.localStorage.getItem("cookiesConsent");
    setShowConsent(saved !== "true" && saved !== "false");
  }, []);
  const choose = (value) => {
    localStorage.setItem("cookiesConsent", String(value));
    setShowConsent(false);
  };
  if (!showConsent) return null;
  return (
    <Box
      component="section"
      aria-labelledby="cookie-preferences-title"
      sx={{
        position: "fixed",
        bottom: `calc(${MOBILE_BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom, 0px) + 8px)`,
        [`@media ${DESKTOP_LAYOUT_MEDIA_QUERY}`]: { bottom: 24 },
        right: { xs: 8, md: 24 },
        left: { xs: 8, md: "auto" },
        zIndex: 1200,
        width: { xs: "auto", md: 360 },
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.paper",
        boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
        p: 2,
        maxHeight: "50dvh",
        overflowY: "auto",
      }}
    >
      <Typography
        id="cookie-preferences-title"
        component="h2"
        sx={{ fontSize: 18, fontWeight: 700, mb: 1 }}
      >
        {t("Cookie preferences")}
      </Typography>
      {text && (
        <Box
          component="details"
          sx={{
            mb: 1.5,
            "& summary": {
              cursor: "pointer",
              minHeight: 44,
              alignContent: "center",
              color: "text.primary",
              fontSize: 14,
            },
            "& p": { fontSize: 14, lineHeight: 1.6, color: "text.secondary" },
          }}
        >
          <Box component="summary">{t("Read cookie notice")}</Box>
          <Typography>{text}</Typography>
        </Box>
      )}
      <Stack direction="row" spacing={1}>
        <Button
          id="cookies-deny-btn"
          variant="outlined"
          onClick={() => choose(false)}
          sx={{ flex: 1, minHeight: 44 }}
        >
          {t("Deny")}
        </Button>
        <Button
          id="cookies-accept-btn"
          variant="contained"
          onClick={() => choose(true)}
          sx={{ flex: 1, minHeight: 44, boxShadow: "none" }}
        >
          {t("Accept")}
        </Button>
      </Stack>
    </Box>
  );
}
