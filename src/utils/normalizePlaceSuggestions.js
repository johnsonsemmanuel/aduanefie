export function normalizePlaceSuggestions(payload) {
  if (Array.isArray(payload?.suggestions))
    return payload.suggestions
      .map((item) => ({
        place_id: item?.placePrediction?.placeId,
        description: [
          item?.placePrediction?.structuredFormat?.mainText?.text,
          item?.placePrediction?.structuredFormat?.secondaryText?.text,
        ]
          .filter(Boolean)
          .join(", "),
      }))
      .filter((item) => item.place_id && item.description);
  return Array.isArray(payload?.predictions)
    ? payload.predictions.filter((item) => item?.place_id && item?.description)
    : [];
}
