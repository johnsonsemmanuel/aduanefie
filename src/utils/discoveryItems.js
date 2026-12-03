export function uniqueDiscoveryItems(items = [], featured = []) {
  const seen = new Set(featured.map((item) => String(item.id)));
  return items.filter((item) => {
    if (!item?.id || seen.has(String(item.id))) return false;
    seen.add(String(item.id));
    return true;
  });
}
