import { useSelector } from "react-redux";
import { getMarketGroup } from "utils/marketplaceGroups";
import ModuleSearchBanner from "../shared/ModuleSearchBanner";

const GrocerySearchBanner = (props) => {
  const module = useSelector((state) => state.utilsData?.selectedModule);
  const bulk = getMarketGroup(module) === "bulk";
  return <ModuleSearchBanner
    title={bulk ? "Find wholesale produce" : "Find fresh produce"}
    subtitle={bulk ? "Browse farms and suppliers for larger orders." : "Shop farms and suppliers near you."}
    {...props}
  />;
};
export default GrocerySearchBanner;
