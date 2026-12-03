import { Box, FormControl, InputLabel, Select } from "@mui/material";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import useGetModule from "api-manage/hooks/react-query/useGetModule";
import { setModules } from "redux/slices/configData";
import { groupMarketplaceModules } from "utils/marketplaceGroups";

// Keep the exact order/coupon module IDs while organizing filters by market.
// Cross-border currently shares the Bulk catalogue; it has no separate history API.
export default function ModuleTabbedLayout({
  activeModuleId,
  onModuleChange,
  children,
  mobileBareContent = false,
}) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { modules } = useSelector((state) => state.configData);
  const { data, refetch } = useGetModule();
  useEffect(() => {
    if (!modules?.length) refetch();
  }, [modules?.length, refetch]);
  useEffect(() => {
    if (data?.length) dispatch(setModules(data));
  }, [data, dispatch]);
  const groups = groupMarketplaceModules(modules || []).filter(
    (group) => group.module || group.supportingModules.length
  );
  const groupedIds = new Set(
    groups.flatMap((group) =>
      [group.module, ...group.supportingModules]
        .filter(Boolean)
        .map((module) => String(module.id))
    )
  );
  const otherRecords = (modules || []).filter(
    (module) =>
      module.module_type !== "ride-share" && !groupedIds.has(String(module.id))
  );
  if (otherRecords.length)
    groups.push({
      key: "other-records",
      title: "Other catalogues",
      supportingModules: otherRecords,
    });
  const options = groups.flatMap((group) =>
    [group.module, ...group.supportingModules].filter(Boolean)
  );
  const active =
    options.find((module) => String(module.id) === String(activeModuleId)) ||
    options[0];
  useEffect(() => {
    if (active && activeModuleId == null) onModuleChange?.(active);
  }, [active?.id, activeModuleId]);
  if (!active) return null;
  return (
    <Box sx={{ bgcolor: "background.default" }}>
      <Box
        sx={{
          p: 2,
          bgcolor: "background.paper",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <FormControl fullWidth sx={{ maxWidth: 420 }}>
          <InputLabel htmlFor="account-market-filter">
            {t("Market / catalogue")}
          </InputLabel>
          <Select
            native
            value={active.id}
            label={t("Market / catalogue")}
            inputProps={{ id: "account-market-filter" }}
            onChange={(event) =>
              onModuleChange?.(
                options.find(
                  (module) => String(module.id) === event.target.value
                )
              )
            }
          >
            {groups.map((group) => (
              <optgroup key={group.key} label={t(group.title)}>
                {[group.module, ...group.supportingModules]
                  .filter(Boolean)
                  .map((module) => (
                    <option key={module.id} value={module.id}>
                      {t(
                        module.id === group.module?.id
                          ? group.title
                          : module.module_name
                      )}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Select>
        </FormControl>
      </Box>
      <Box
        sx={{
          bgcolor: "background.paper",
          borderRadius: mobileBareContent ? 0 : "0 0 16px 16px",
          overflow: "hidden",
        }}
      >
        {typeof children === "function" ? children(active) : children}
      </Box>
    </Box>
  );
}
