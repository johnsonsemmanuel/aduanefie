const MESSAGES = {
  "messages.longitude-latitude_required":
    "Choose a delivery location to continue.",
  "messages.zone_id_required":
    "Choose a delivery location to check availability.",
};

export const apiErrorMessage = (message) =>
  typeof message === "string" && message.trim()
    ? MESSAGES[message] || message
    : "Something went wrong. Please try again.";
