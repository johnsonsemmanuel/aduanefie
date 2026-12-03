import { Box } from "@mui/system";
import BogoListPage from "components/bogo-list";
import OffersSectionPage from "components/home/section-page/OffersSectionPage";
import TabbedSectionPage from "components/home/section-page/TabbedSectionPage";
import { navigateToBogoList } from "helper-functions/navigateToBogoList";

const sectionIcon = (className, color) => (
  <Box sx={{ color, display: "flex" }}>
    <i
      className={className}
      style={{ fontSize: "16px", lineHeight: 1, display: "flex" }}
    />
  </Box>
);

const withMobileContent = (section) => ({
  ...section,
  mobileContent: section.content,
});

export const getMarketplaceSections = ({
  isBogoLive,
  includeVerifiedSeller = false,
}) => {
  const sections = [
    {
      id: "offers",
      label: "Offers",
      icon: sectionIcon("fi fi-rr-badge-percent", "warning.dark"),
      content: <OffersSectionPage />,
    },
    {
      id: "bogo",
      label: "BOGO",
      icon: sectionIcon("fi fi-rr-gift", "info.main"),
      content: <BogoListPage />,
      onClick: navigateToBogoList,
    },
    {
      id: "free-delivery",
      label: "Free Delivery",
      icon: sectionIcon("fi fi-rs-biking-mountain", "info.main"),
      content: <TabbedSectionPage sectionType="free-delivery" />,
    },
    ...(includeVerifiedSeller
      ? [
          {
            id: "verified-seller",
            label: "Verified Seller",
            icon: sectionIcon("fi fi-rr-shield-trust", "info.main"),
            content: <TabbedSectionPage sectionType="verified-seller" />,
          },
        ]
      : []),
    {
      id: "top-rated",
      label: "Top Rated",
      icon: sectionIcon("fi fi-rr-star", "warning.dark"),
      content: <TabbedSectionPage sectionType="top-rated" />,
    },
    {
      id: "nearby",
      label: "Nearby",
      icon: sectionIcon("fi fi-rs-marker", "primary.dark"),
      content: <TabbedSectionPage sectionType="nearby" />,
    },
  ];

  return sections
    .filter((section) => section.id !== "bogo" || isBogoLive)
    .map(withMobileContent);
};
