import { normalizePlaceDetails } from "utils/normalizePlaceDetails";
import { useQuery } from "react-query";
import { placedetails_api } from "../../../ApiRoutes";
import {
  onErrorResponse,
  onSingleErrorResponse,
} from "../../../api-error-response/ErrorResponses";
import MainApi from "../../../MainApi";
import { getApiContent } from "../../../getApiContent";
const getPlaceDetails = async (placeId) => {
  if (placeId) {
    const { data } = await MainApi.get(
      `${placedetails_api}?placeid=${placeId}`
    );
    const details = normalizePlaceDetails(getApiContent(data));
    if (!details)
      throw new Error(
        "This address could not be located. Please choose another search result."
      );
    return details;
  }
};

export default function useGetPlaceDetails(
  placeId,
  placeDetailsEnabled,
  successHandler
) {
  return useQuery(["placeDetails", placeId], () => getPlaceDetails(placeId), {
    enabled: !!placeId && placeDetailsEnabled,
    retry: false,
    onSuccess: successHandler,
    onError: onSingleErrorResponse,
  });
}
