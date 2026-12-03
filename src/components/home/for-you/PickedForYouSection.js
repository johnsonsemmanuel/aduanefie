import React from "react";
import {
  Box,
  Chip,
  Stack,
  styled,
  Typography,
  useTheme,
} from "@mui/material";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { useGetForYouItems } from "api-manage/hooks/react-query/useGetForYouItems";
import NewProductCard from "components/cards/newCard/NewProductCard";
import ProductCardSimmer from "components/Shimmer/ProductCardSimmer";
import SliderSectionHeader from "components/common/SliderSectionHeader";
import { getToken } from "helper-functions/getToken";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";

const SliderWrapper = styled(Box)(({ theme }) => ({
  width: "100%",
  "& .slick-list": {
    overflowX: "hidden",
    overflowY: "visible",
    padding: "8px 0",
  },
  "& .slick-track": {
    marginLeft: 0,
    marginRight: "auto",
  },
  "& .slick-slide": {
    paddingRight: "24px",
  },
  "& .slick-slide:first-child": {
    paddingLeft: 0,
  },
  [theme.breakpoints.down("sm")]: {
    "& .slick-slide": {
      paddingRight: "12px",
    },
  },
}));

const sliderSettings = {
  dots: false,
  infinite: false,
  speed: 500,
  slidesToShow: 5.4,
  slidesToScroll: 1,
  swipeToSlide: true,
  arrows: false,
  responsive: [
    {
      breakpoint: 1025,
      settings: { slidesToShow: 5, slidesToScroll: 1, swipeToSlide: true },
    },
    {
      breakpoint: 760,
      settings: { slidesToShow: 3, slidesToScroll: 2, swipeToSlide: true },
    },
    {
      breakpoint: 600,
      settings: { slidesToShow: 2.8, slidesToScroll: 1, swipeToSlide: true },
    },
    {
      breakpoint: 480,
      settings: { slidesToShow: 2.4, slidesToScroll: 1, swipeToSlide: true },
    },
    {
      breakpoint: 400,
      settings: { slidesToShow: 2.1, slidesToScroll: 1, swipeToSlide: true },
    },
    {
      breakpoint: 340,
      settings: { slidesToShow: 1.7, slidesToScroll: 1, swipeToSlide: true },
    },
  ],
};

const PickedForYouSection = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const isLoggedIn = Boolean(getToken());
  const slider = React.useRef(null);
  const [currentSlide, setCurrentSlide] = React.useState(0);

  const { data, isLoading } = useGetForYouItems({ limit: 8, offset: 1 });
  const items = data?.items ?? [];
  const isPersonalized = Boolean(data?.personalized);

  if (!isLoading && items.length === 0) {
    return null;
  }

  return (
    <Box
      sx={{
        maxWidth: "1320px",
        width: "100%",
        mx: "auto",
        px: { xs: "16px", md: "0px" },
      }}
    >
      <SliderSectionHeader
        sliderRef={slider}
        currentSlide={currentSlide}
        totalSlides={isLoading ? 0 : Math.min(items.length, 8)}
        sx={{ mb: { xs: "12px", md: "16px" } }}
        heading={
          <Box>
            <Stack direction="row" alignItems="center" gap={1}>
              <Typography
                sx={{
                  fontSize: { xs: "18px", md: "22px" },
                  fontWeight: 700,
                  color: "text.primary",
                }}
              >
                {isPersonalized
                  ? t("Picked For You")
                  : t("Smart Picks Near You")}
              </Typography>
              <Chip
                size="small"
                label={isPersonalized ? t("Tailored") : t("Trending")}
                sx={{
                  height: "22px",
                  fontSize: "11px",
                  fontWeight: 700,
                  bgcolor: theme.palette.action.selected,
                  color: theme.palette.text.primary,
                }}
              />
            </Stack>
            <Typography
              sx={{ fontSize: "13px", color: "text.secondary", mt: 0.25 }}
            >
              {isPersonalized
                ? t(
                    "Recommended from your interests, orders, and favourite farms.",
                  )
                : t("Top produce, group buys, and fresh harvests in your area.")}
            </Typography>
          </Box>
        }
        trailing={
          isLoggedIn ? (
            <Chip
              size="small"
              clickable
              onClick={() => router.push("/interest")}
              icon={
                <i
                  className="fi fi-rr-sliders-h"
                  style={{ fontSize: "12px", marginLeft: "6px" }}
                />
              }
              label={t("Tune Preferences")}
              variant="outlined"
              sx={{
                fontWeight: 600,
                fontSize: "12px",
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
              }}
            />
          ) : undefined
        }
      />

      <SliderWrapper>
        <Slider
          {...sliderSettings}
          ref={slider}
          afterChange={(index) => setCurrentSlide(index)}
        >
          {isLoading
            ? Array.from({ length: 6 }).map((_, index) => (
                <ProductCardSimmer key={index} />
              ))
            : items.slice(0, 8).map((item) => (
                <Box key={item.id}>
                  <NewProductCard
                    variant="vertical"
                    item={item}
                    cardWidth={{ xs: "150px", md: "170px" }}
                  />
                </Box>
              ))}
        </Slider>
      </SliderWrapper>
    </Box>
  );
};

export default PickedForYouSection;
