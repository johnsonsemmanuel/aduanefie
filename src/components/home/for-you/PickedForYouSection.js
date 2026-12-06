import useGetPopularItemsNearby from "api-manage/hooks/react-query/useGetPopularItemsNearby";
import { uniqueDiscoveryItems } from "utils/discoveryItems";
import { Box, Button, Skeleton, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useGetForYouItems } from "api-manage/hooks/react-query/useGetForYouItems";
import NewProductCard from "components/cards/newCard/NewProductCard";
import ProductGrid from "components/common/ProductGrid";
import { getToken } from "helper-functions/getToken";
import { useEffect, useState } from "react";

export default function PickedForYouSection({ inset = false }) {
  const { t } = useTranslation();
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => setHasMounted(true), []);
  const { data, isLoading } = useGetForYouItems({ limit: 10, offset: 1 });
  const { data: popular } = useGetPopularItemsNearby(
    { offset: 1, type: "all" },
    false
  );
  const items = uniqueDiscoveryItems(data?.items, popular?.products);
  const personalized = Boolean(data?.personalized);
  if (!isLoading && !items.length) return null;
  return (
    <Box
      component="section"
      aria-labelledby="produce-discovery-title"
      sx={{
        maxWidth: 1320,
        width: "100%",
        mx: "auto",
        px: inset ? 0 : { xs: 2, md: 0 },
        py: 3,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography
            component="h2"
            id="produce-discovery-title"
            sx={{
              fontSize: { xs: 20, md: 24 },
              fontWeight: 700,
              lineHeight: 1.3,
            }}
          >
            {t(personalized ? "Picked for you" : "Explore more produce")}
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: 14, mt: 0.5 }}>
            {t(
              personalized
                ? "Recommendations based on your interests and activity."
                : "Discover produce from farms and suppliers."
            )}
          </Typography>
        </Box>
        {hasMounted && getToken() && (
          <Button
            component={Link}
            href="/interest"
            sx={{ minHeight: 44, flexShrink: 0 }}
          >
            {t("Preferences")}
          </Button>
        )}
      </Stack>
      <ProductGrid>
        {isLoading
          ? Array.from({ length: 10 }, (_, index) => (
              <Skeleton key={index} variant="rounded" height={250} />
            ))
          : items.map((item) => (
              <Box key={item.id} sx={{ minWidth: 0 }}>
                <NewProductCard item={item} cardWidth="100%" />
              </Box>
            ))}
      </ProductGrid>
    </Box>
  );
}
