import { getMarketplaceSections } from "../shared/marketplaceSectionsConfig";
import isVerifiedStoreEnabled from "helper-functions/isVerifiedStoreEnabled";

export const SECTION_GAP = 3;

export const getEcommerceSections = (configData, isBogoLive) =>
  getMarketplaceSections({
    isBogoLive,
    includeVerifiedSeller: isVerifiedStoreEnabled(configData),
  });
