import { useSelector } from "react-redux";
import CustomLanguage from "components/header/top-navbar/language/CustomLanguage";

// Every header/account entry uses one preference flow. A language-only choice
// must never clear the market, delivery zone or currency in another variant.
export default function AccountLanguageButton() {
  const { language, countryCode } = useSelector((state) => state.configData);
  return <CustomLanguage language={language} countryCode={countryCode} />;
}
