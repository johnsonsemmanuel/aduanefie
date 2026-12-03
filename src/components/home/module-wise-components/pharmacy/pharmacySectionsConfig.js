import { getMarketplaceSections } from "../shared/marketplaceSectionsConfig";

export const SECTION_GAP = 3;

export const getPharmacySections = (isBogoLive) =>
  getMarketplaceSections({ isBogoLive });
