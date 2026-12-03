import { getActiveCountry } from "helper-functions/marketZone";
import MainApi from "../../MainApi";
import { data_limit, moduleList, popular_items } from "../../ApiRoutes";
import { useQuery } from "react-query";
import { onErrorResponse } from "../../api-error-response/ErrorResponses";
import { getModuleId } from "helper-functions/getModuleId";
import { getApiCollection } from "../../getApiContent";
const getData = async (pageParams) => {
  const { offset, type } = pageParams;
  const { data } = await MainApi.get(
    `${popular_items}?limit=${data_limit}&offset=${offset}&type=${type}`
  );
  return getApiCollection(data, "products");
};

export default function useGetPopularItemsNearby(pageParams, enabled = true) {
  const zone =
    typeof window !== "undefined" ? localStorage.getItem("zoneid") : null;
  return useQuery(
    [
      "popular-items-nearby",
      getModuleId(),
      getActiveCountry(),
      zone,
      pageParams.offset,
      pageParams.type,
    ],
    () => getData(pageParams),
    {
      enabled: enabled && Boolean(zone),
      cacheTime: 300000,
      staleTime: 1000 * 60 * 5, // 5 minutes
      onError: onErrorResponse,
    }
  );
}
