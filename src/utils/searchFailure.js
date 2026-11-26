export const searchNeedsLocation = (error) => {
  const errors = error?.response?.data?.errors;
  return (
    Array.isArray(errors) &&
    errors.some((item) => ["longitude-latitude", "zoneId"].includes(item?.code))
  );
};
