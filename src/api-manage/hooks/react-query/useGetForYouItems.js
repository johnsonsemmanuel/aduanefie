import { getApiContent } from "../../getApiContent";
import { readCurrentLocation } from "helper-functions/validLocation";
import { getActiveCountry } from "helper-functions/marketZone";
import { useSelector } from "react-redux";
import { useQuery } from "react-query";
import MainApi from "../../MainApi";
import { for_you_items_api } from "../../ApiRoutes";
import { getModuleId } from "helper-functions/getModuleId";
import { getToken } from "helper-functions/getToken";

const getForYouItems = async ({ limit = 12, offset = 1 } = {}) => {
  let recentIds = "";
  if (typeof window !== "undefined") {
    try {
      const stored = JSON.parse(
        localStorage.getItem("recent_viewed_items") || "[]"
      );
      if (Array.isArray(stored) && stored.length > 0) {
        recentIds = stored.slice(0, 15).join(",");
      }
    } catch {
      // ignore malformed storage
    }
  }

  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  if (recentIds) {
    params.set("recent_ids", recentIds);
  }

  const { data } = await MainApi.get(
    `${for_you_items_api}?${params.toString()}`
  );
  return getApiContent(data);
};

export const useGetForYouItems = ({
  limit = 12,
  offset = 1,
  enabled = true,
} = {}) => {
  const moduleId = getModuleId();
  const hasToken = Boolean(getToken());
  const customerId = useSelector((state) => state.profileInfo?.profileInfo?.id);
  const location =
    typeof window !== "undefined"
      ? readCurrentLocation(localStorage.getItem("currentLatLng"))
      : null;
  const zone =
    typeof window !== "undefined" ? localStorage.getItem("zoneid") : null;
  return useQuery(
    [
      "for-you-items",
      moduleId,
      hasToken ? customerId : "guest",
      getActiveCountry(),
      zone,
      location?.lat,
      location?.lng,
      limit,
      offset,
    ],
    () => getForYouItems({ limit, offset }),
    {
      enabled:
        enabled &&
        Boolean(moduleId) &&
        Boolean(zone) &&
        (!hasToken || Boolean(customerId)),
      staleTime: 1000 * 60 * 3,
    }
  );
};
