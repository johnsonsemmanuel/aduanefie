import Link from "next/link";
import MarketChoices from "components/common/MarketChoices";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

export default function MarketEntryActions() {
  const { t } = useTranslation();
  return (
    <Box
      component="section"
      aria-label={t("Choose your market")}
      sx={{ py: { xs: 3, md: 4 } }}
    >
      <MarketChoices />
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems="center"
        justifyContent="center"
        spacing={1}
        sx={{ mt: 2 }}
      >
        <Typography color="text.secondary">
          {t("For farmers, suppliers and equipment manufacturers")}
        </Typography>
        <Button component={Link} href="/store-registration">
          {t("Register your business")}
        </Button>
      </Stack>
    </Box>
  );
}
