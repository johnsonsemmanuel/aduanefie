import Link from "next/link";
import { Box, Button, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import CustomContainer from "components/container";
import CustomLogo from "components/logo/CustomLogo";

// The introduction needs orientation, not the catalogue's location/search toolbar.
export default function WelcomeHeader({ configData }) {
  const { t } = useTranslation();
  return (
    <Box
      component="header"
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <CustomContainer>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ minHeight: 72, gap: 2 }}
        >
          <CustomLogo
            logoImg={configData?.logo_full_url}
            atlText={configData?.business_name || "Aduanefie"}
            width="144px"
            height="48px"
          />
          <Button
            component={Link}
            href="/home?module=2"
            variant="outlined"
            sx={{ minHeight: 44, px: 2 }}
          >
            {t("Browse Shop")}
          </Button>
        </Stack>
      </CustomContainer>
    </Box>
  );
}
