// Customer-facing markets are independent of the legacy API catalogue types.
// Keep the original module IDs: carts and orders still depend on them.
export const MARKET_GROUPS = [
  {
    key: "nearby",
    title: "Nearby Market",
    description: "Shop fresh produce from nearby farms and sellers.",
    action: "Shop nearby",
    moduleId: 1,
  },
  {
    key: "bulk",
    title: "Bulk",
    description:
      "Buy larger quantities. Check minimum orders, pack sizes and delivery terms.",
    action: "Browse bulk produce",
    moduleId: 2,
  },
  {
    key: "cross-border",
    title: "Cross Border",
    description:
      "Explore African trade corridors and sourcing support. Trade arrangements require approval.",
    action: "Explore cross-border trade",
    href: "/trade",
  },
];

export const getMarketGroup = (module) => {
  if (
    String(module?.id) === "2" ||
    /wholesale|bulk/i.test(module?.module_name || "") ||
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
