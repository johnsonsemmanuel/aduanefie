import { useSelector } from "react-redux";
import CustomLanguage from "components/header/top-navbar/language/CustomLanguage";
import { Box, Stack } from "@mui/material";
import CustomContainer from "components/container";
import CustomLogo from "components/logo/CustomLogo";

// The introduction needs orientation, not the catalogue's location/search toolbar.
export default function WelcomeHeader({ configData }) {
  const { language, countryCode } = useSelector((state) => state.configData);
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
          sx={{ minHeight: 64, gap: 1 }}
        >
          <CustomLogo
            logoImg={configData?.logo_full_url}
            atlText={configData?.business_name || "Aduanefie"}
            width="120px"
            height="48px"
          />
          <Stack direction="row" alignItems="center" spacing={1}>
            <CustomLanguage
              language={language}
              countryCode={countryCode}
              noText
            />
          </Stack>
        </Stack>
      </CustomContainer>
    </Box>
  );
}
