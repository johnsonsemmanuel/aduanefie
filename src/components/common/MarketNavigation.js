import Link from "next/link";
import { Box, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { MARKET_GROUPS } from "utils/marketplaceGroups";

// One market navigation for catalogue and cross-border pages. Catalogue IDs
// remain unchanged; this is a customer-facing grouping, not a data migration.
export default function MarketNavigation({ active }) {
  const { t } = useTranslation();
  return (
    <Box component="nav" aria-label={t("Markets")} sx={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 0.5, p: 0.5, mb: 3, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}>
      {MARKET_GROUPS.map((market) => (
        <Button key={market.key} component={Link} href={market.href || `/home?module=${market.moduleId}`} aria-current={active === market.key ? "page" : undefined} variant={active === market.key ? "contained" : "text"} disableElevation sx={{ minWidth: 0, minHeight: 44, px: { xs: 0.5, sm: 2 }, fontSize: { xs: 12, sm: 14 }, lineHeight: 1.3 }}>
          {t(market.title)}
        </Button>
      ))}
    </Box>
  );
}
