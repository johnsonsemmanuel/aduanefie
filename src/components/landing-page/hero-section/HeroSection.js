import { Box, Typography, useTheme } from "@mui/material";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import CustomContainer from "../../container";
import HeroTitleSection from "./HeroTitleSection";
const HeroSection = ({ landingPageDataheroSection }) => {
  const theme = useTheme();

  return (
    <CustomContainer>
      <CustomBoxFullWidth
        sx={{
          mt: { xs: 2, sm: 3, md: 4 },
          mb: { xs: 2, md: 3 },
          borderRadius: { xs: "14px", md: "20px" },
          position: "relative",
          backgroundColor: theme.palette.primary.lite,
          padding: { xs: "16px", sm: "24px", md: "32px" },
          display: "flex",
          alignItems: {
            xs: "flex-start",
            sm: "center",
          },
        }}
      >
        <Box sx={{ position: "relative", zIndex: 1, width: "100%" }}>
          <CustomStackFullWidth spacing={{ xs: 1, sm: 1.5 }} sx={{ mb: { xs: 1.5, md: 2 }, maxWidth: "780px", margin: "0 auto" }}>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: "22px", sm: "32px", md: "40px" },
                fontWeight: "bold",
                color: theme.palette.neutral[1000],
                textAlign: "center",
                lineHeight: 1.2,
              }}
            >
              {landingPageDataheroSection?.header_title}
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: "14px", sm: "16px" },
                fontWeight: "400",
                color: theme.palette.text.secondary,
                textAlign: "center",
                lineHeight: 1.5,
              }}
            >
              {landingPageDataheroSection?.header_sub_title}
            </Typography>
          </CustomStackFullWidth>
          <Box sx={{ mt: { xs: 1, md: 1.5 }, width: "100%", mx: "auto" }}>
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: "14px", sm: "16px", md: "18px" },
                fontWeight: "500",
                color: theme.palette.neutral[500],
                textAlign: "center",
                lineHeight: 1.2,
                marginBottom: { xs: "8px", md: "12px" },
              }}
            >
              {landingPageDataheroSection?.header_tag_line}
            </Typography>
            <HeroTitleSection landingPageData={landingPageDataheroSection} />
          </Box>
        </Box>
      </CustomBoxFullWidth>

    </CustomContainer>
  );
};

export default HeroSection;
