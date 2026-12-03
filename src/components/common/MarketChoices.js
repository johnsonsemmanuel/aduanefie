import MarketIllustration from "./MarketIllustration";
import Link from "next/link";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { groupMarketplaceModules } from "utils/marketplaceGroups";

export default function MarketChoices({
  modules,
  onSelect,
  onNavigate,
  selectedModule,
  loading = false,
  compact = false,
}) {
  const { t } = useTranslation();
  const groups = groupMarketplaceModules(modules);
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
        gap: 2,
      }}
    >
      {groups.map((group) => {
        const unavailable =
          !loading && onSelect && !group.href && !group.module;
        const selected =
          group.module &&
          String(group.module.id) === String(selectedModule?.id);
        const primaryProps = group.href
          ? { component: Link, href: group.href, onClick: onNavigate }
          : onSelect
          ? {
              onClick: () => onSelect(group.module),
              disabled: loading || unavailable,
            }
          : { component: Link, href: `/home?module=${group.moduleId}` };
        return (
          <Stack
            key={group.key}
            spacing={compact ? 1 : 1.5}
            sx={{
              p: compact ? 1.5 : 2.5,
              border: "1px solid",
              borderColor: selected ? "primary.main" : "divider",
              borderRadius: 2,
              bgcolor: "background.paper",
              minWidth: 0,
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{ flex: 1 }}
            >
              <MarketIllustration
                market={group.key}
                src={group.module?.icon_full_url}
                loading={loading && !group.href}
              />
              <Box>
                <Typography
                  component="h3"
                  sx={{
                    fontSize: compact ? 18 : 20,
                    fontWeight: 700,
                    lineHeight: 1.3,
                  }}
                >
                  {t(group.title)}
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ mt: 0.5, fontSize: 14, lineHeight: 1.5 }}
                >
                  {t(group.description)}
                </Typography>
              </Box>
            </Stack>
            <Button
              {...primaryProps}
              variant={group.href ? "outlined" : "contained"}
              sx={{ minHeight: 44, boxShadow: "none" }}
            >
              {t(unavailable ? "Unavailable in this area" : group.action)}
            </Button>
            {group.supportingModules.length > 0 && (
              <Box
                component="details"
                sx={{ color: "text.secondary", fontSize: 14 }}
              >
                <Box
                  component="summary"
                  sx={{
                    cursor: "pointer",
                    minHeight: 44,
                    display: "list-item",
                    pt: 1,
                  }}
                >
                  {t(
                    group.key === "bulk"
                      ? "Equipment & logistics"
                      : "Inputs & services"
                  )}
                </Box>
                <Stack>
                  {group.supportingModules.map((module) => (
                    <Button
                      key={module.id}
                      onClick={() => onSelect?.(module)}
                      sx={{ justifyContent: "flex-start", minHeight: 44 }}
                    >
                      {t(module.module_name)}
                    </Button>
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        );
      })}
    </Box>
  );
}
