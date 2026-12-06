import { Alert, Box, Button, Skeleton, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import CustomContainer from "components/container";
import { matchesMarketplaceModule } from "utils/marketplaceNavigation";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setModules } from "redux/slices/configData";
import { setResetStoredData } from "redux/slices/storedData";
import { setSelectedModule } from "redux/slices/utils";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import useGetModule from "../../api-manage/hooks/react-query/useGetModule";
import HomePageComponents from "../home/HomePageComponents";
import { getModuleIdentifier, saveModuleParam } from "../../utils/moduleParamManager";
import { useIsRehydrated } from "../../hooks/useIsRehydrated";

const ModuleWiseLayout = ({ configData, landingPageData, routeSection, routeCategory }) => {
	const [rerender, setRerender] = useState(false);
	const [hasMounted, setHasMounted] = useState(false);
	const isRehydrated = useIsRehydrated();
	useEffect(() => setHasMounted(true), []);
	const { selectedModule } = useSelector((state) => state.utilsData);
	const { data, refetch, isError } = useGetModule();
	const { t } = useTranslation();
	const dispatch = useDispatch();
	const router = useRouter();

	useEffect(() => {
		if (router.pathname === "/" || router.pathname === "/home") {
			refetch();
		}
	}, [router.pathname, refetch]);

	useEffect(() => {
		if (data?.length > 0) {
			dispatch(setModules(data));
		}
	}, [data, dispatch]);

	useEffect(() => {
		if (selectedModule) {
			handleModuleSelect();
		}
	}, [selectedModule]);

	const handleModuleSelect = () => {
		dispatch(setResetStoredData());
		setRerender((prevState) => !prevState);
	};

	const moduleSelectHandler = async (item) => {
		const moduleIdentifier = getModuleIdentifier(item);
		
		// Save module to localStorage and cookie
		saveModuleParam(item?.id, item?.slug);
		
		const { module_id: legacyModuleId, ...restQuery } = router.query;
		const nextQuery = { ...restQuery, module: moduleIdentifier };
		if (router.query.search) {
			const { search, ...restQuery } = nextQuery;
			await router.replace({ pathname: "/home", query: restQuery });
		}
		localStorage.setItem("module", JSON.stringify(item));
		dispatch(setSelectedModule(item));
		if (!router.query.search) {
			router.replace(
				{ pathname: router.pathname, query: nextQuery },
				undefined,
				{ shallow: true }
			);
		}
	};

  const requestedModule = router.query.module || router.query.module_id;
	// Redux persistence may restore a module before React hydrates this route.
	// Keep SSR and the first client tree on the same loading shell until both
	// browser mount and persisted state are ready.
	if (
		!hasMounted ||
		!isRehydrated ||
		!selectedModule ||
		(requestedModule && !matchesMarketplaceModule(requestedModule, selectedModule))
	) {
    return <CustomContainer><Box sx={{ py: 3 }}>
      <Typography component="h1" sx={{ fontSize: 24, fontWeight: 700, mb: 2 }}>{t("Shop")}</Typography>
      {isError ? <Alert severity="error" action={<Button onClick={() => refetch()}>{t("Retry")}</Button>}>{t("We could not load this marketplace. Please try again.")}</Alert>
        : <Box role="status" aria-label={t("Loading marketplace")}><Typography sx={{ mb: 2 }}>{t("Loading marketplace")}</Typography><Skeleton variant="rounded" height={80} sx={{ mb: 2 }} /><Skeleton variant="rounded" height={260} /></Box>}
    </Box></CustomContainer>;
  }

	return (
		<CustomStackFullWidth>
			{/* ModuleSelect sidebar hidden */}
			<HomePageComponents
				key={rerender}
				configData={configData}
				landingPageData={landingPageData}
				routeSection={routeSection}
				routeCategory={routeCategory}
			/>
		</CustomStackFullWidth>
	);
};

export default React.memo(ModuleWiseLayout);
