// Customer-facing markets are independent of the legacy API catalogue types.
// Keep the original module IDs: carts and orders still depend on them.
export const MARKET_GROUPS = [
  {
    key: "nearby",
    title: "Nearby Market",
    description: "Fresh produce, farm inputs and local services.",
    action: "Shop nearby",
    moduleId: 1,
  },
  {
    key: "bulk",
    title: "Bulk",
    description: "Wholesale produce and farm equipment.",
    action: "Browse bulk produce",
    moduleId: 2,
  },
  {
    key: "cross-border",
    title: "Cross Border",
    description: "Source across Africa. Trade arrangements require approval.",
    action: "Explore cross-border trade",
    href: "/trade",
  },
];

export const getMarketGroup = (module) => {
  if (
    ["2", "4"].includes(String(module?.id)) ||
    /wholesale|bulk|equipment|machinery/i.test(module?.module_name || "") ||
    module?.module_type === "parcel"
  )
    return "bulk";
  return "nearby";
};

export const groupMarketplaceModules = (modules = []) =>
  MARKET_GROUPS.map((group) => ({
    ...group,
    module: modules.find(
      (module) => String(module.id) === String(group.moduleId)
    ),
    supportingModules: group.href
      ? []
      : modules.filter(
          (module) =>
            !["1", "2"].includes(String(module.id)) &&
            !["ride-share", "rental"].includes(module.module_type) &&
            getMarketGroup(module) === group.key
        ),
  }));
