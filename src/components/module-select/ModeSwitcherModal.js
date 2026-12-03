import React, { useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedModule } from "redux/slices/utils";
import { setModules } from "redux/slices/configData";
import { getModuleIdentifier, saveModuleParam } from "utils/moduleParamManager";
import CustomModal from "components/modal";
import MarketChoices from "components/common/MarketChoices";
import PanelHeader from "components/common/PanelHeader";
import useGetModule from "api-manage/hooks/react-query/useGetModule";
import { zoneWiseModule, getCurrentZoneIds } from "./moduleZone";

export const MODE_CHOSEN_STORAGE_KEY = "aduanefie_mode_chosen";

export default function ModeSwitcherModal({
  open,
  onClose,
  isGreeting = false,
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useDispatch();
  const { selectedModule } = useSelector((state) => state.utilsData);
  const { data, refetch, isFetching, isError } = useGetModule();
  useEffect(() => {
    if (open) refetch();
  }, [open, refetch]);
  useEffect(() => {
    if (data) dispatch(setModules(data));
  }, [data, dispatch]);
  const availableModules = getCurrentZoneIds() ? zoneWiseModule(data) : data;
  const close = () => {
    localStorage.setItem(MODE_CHOSEN_STORAGE_KEY, "1");
    onClose?.();
  };
  const select = (module) => {
    if (!module) return;
    localStorage.setItem("module", JSON.stringify(module));
    saveModuleParam(module.id, module.slug);
    dispatch(setSelectedModule(module));
    close();
    router.push({
      pathname: "/home",
      query: { module: getModuleIdentifier(module) },
    });
  };
  return (
    <CustomModal
      openModal={open}
      handleClose={close}
      ariaLabelledby="marketplace-dialog-title"
      maxWidth="960px"
    >
      <PanelHeader
        title={t(isGreeting ? "Choose your market" : "Switch marketplace")}
        titleId="marketplace-dialog-title"
        onClose={close}
      />
      <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {t("Choose how you want to buy. Your selected location is kept.")}
        </Typography>
        {isFetching && !data ? (
          <Box role="status" sx={{ p: 3, textAlign: "center" }}>
            <CircularProgress size={28} aria-label={t("Loading markets")} />
          </Box>
        ) : isError ? (
          <Alert
            severity="error"
            action={<Button onClick={() => refetch()}>{t("Retry")}</Button>}
          >
            {t("Markets could not be loaded. Please try again.")}
          </Alert>
        ) : (
          <MarketChoices
            modules={availableModules || []}
            onSelect={select}
            onNavigate={close}
            selectedModule={selectedModule}
          />
        )}
      </Box>
    </CustomModal>
  );
}
