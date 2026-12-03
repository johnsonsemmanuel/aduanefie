export function resolveLanguageOption(options, language, country) {
  return (
    options.find(
      (option) =>
        option.languageCode === language && option.countryCode === country
    ) ||
    options.find(
      (option) => option.languageCode === language && !option.countryCode
    ) ||
    options[0]
  );
}

export function localePreferenceChange(selection, currentCountry) {
  return {
    language: selection.languageCode,
    country: selection.countryCode || currentCountry,
    changeCountry: Boolean(selection.countryCode),
  };
}
