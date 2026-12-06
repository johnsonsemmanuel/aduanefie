import { Alert, Box, Button, Grid, Stack } from "@mui/material";
import Link from "next/link";
import React, { useEffect, useMemo } from "react";
import { useInView } from "react-intersection-observer";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import useGetStoresByFiltering from "../../../api-manage/hooks/react-query/store/useGetStoresByFiltering";
import NewStoreCard from "components/cards/newCard/NewStoreCard";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { normalizeServiceStore, MOCK_SERVICES } from "components/home/module-wise-components/service/components/global/serviceStoreModel";
import NewStoreCardSkeleton from "components/Shimmer/NewStoreCardSkeleton";
import DotSpin from "../../DotSpin";
import EmptySearchResults from "components/EmptySearchResults";
import { getModuleId } from "helper-functions/getModuleId";

const AllStores = (props) => {
  const {
    selectedFilterValue,
    configData,
    setTotalDataCount,
    filteredData,
  } = props;

  const { ref, inView } = useInView();
  const canBrowseBulk = String(getModuleId()) === "1";

  const pageParams = {
    type: selectedFilterValue,
    limit: 12,
    filteredData,
    enabled: true,
  };

  const {
    data,
    isError,
    isFetchingNextPage,
    isLoading,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useGetStoresByFiltering(pageParams);

  const storeData = useMemo(
    () => (data?.pages ?? []).flatMap((page) => page?.stores ?? []),
    [data]
  );

  useEffect(() => {
    const lastPage = data?.pages?.[data.pages.length - 1];
    if (lastPage?.total_size !== undefined) {
      setTotalDataCount(lastPage.total_size);
    }
  }, [data, setTotalDataCount]);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <CustomBoxFullWidth>
      <Grid container spacing={3}>
        {isError && !isLoading && (
          <Grid item xs={12}>
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={() => refetch()}>
                  Retry
                </Button>
              }
            >
              We couldn’t load store listings. Please try again.
            </Alert>
          </Grid>
        )}
        {storeData.length === 0 && !isLoading && !isError && (
          <Grid item xs={12}>
            <Stack alignItems="center" spacing={0.5} sx={{ py: { xs: 3, md: 5 }, textAlign: "center" }}>
              <EmptySearchResults
                text={canBrowseBulk ? "No nearby stores found" : "No stores found for this location"}
                description={
                  canBrowseBulk
                    ? "No nearby stores serve this delivery location. Browse bulk supply or choose another delivery location."
                    : "Try another delivery location using the location control above."
                }
              />
              {canBrowseBulk && (
                <Button
                  component={Link}
                  href="/home?module=2"
                  variant="contained"
                  sx={{ mt: 1, minHeight: 44, color: "primary.contrastText" }}
                >
                  Browse bulk supply
                </Button>
              )}
            </Stack>
          </Grid>
        )}
        {storeData.length > 0 &&
          !isLoading &&
          storeData.map((item, index) => (
            <Grid key={index} item xs={12} sm={6} md={4}>
              <Box sx={{ "& > *": { width: "100% !important" } }}>
                <NewStoreCard
                  variant="normal"
                  item={item}
                  imageUrl={item?.cover_photo_full_url}
                />
              </Box>
            </Grid>
          ))}
        {isLoading &&
          [...Array(6)].map((_, i) => (
            <Grid key={i} item xs={12} sm={6} md={4}>
              <NewStoreCardSkeleton />
            </Grid>
          ))}
        {!isLoading && isFetchingNextPage && (
          <CustomStackFullWidth alignItems="center" justifyContent="center" mt="3rem">
            <DotSpin />
          </CustomStackFullWidth>
        )}
      </Grid>
      {hasNextPage && <CustomBoxFullWidth ref={ref} />}
    </CustomBoxFullWidth>
  );
};

AllStores.propTypes = {};

export default React.memo(AllStores);
