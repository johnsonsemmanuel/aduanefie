# African language rollout

3 December 2026 — implementation and verified provider coverage

The website already uses i18next/react-i18next. Core marketplace UI strings now live in `src/language/marketplace/en.json` and `fr.json`; French is merged into the existing resource. The welcome header exposes the same language control as the marketplace. Language-only English/French choices preserve country, currency and delivery location. Explicit market changes still clear stale delivery coordinates. Nigeria's selected-market label no longer incorrectly resolves to Ghana merely because both use English.

French supports the core flows used by French-speaking customers in Togo and Benin. It does not imply delivery, payment or regulatory readiness in Benin: there is no Benin market profile in the current checkout configuration. English fallback remains for untranslated secondary screens.

## Local language coverage

| Audience | Language | Provider code | Current delivery status |
|---|---|---|---|
| Nigeria | English | en | Existing UI |
| Nigeria | Hausa, Igbo, Yoruba | ha, ig, yo | Google NMT draft adapter prepared; native review and backend locale alignment needed |
| Togo | French | fr | Core UI expanded |
| Togo / Benin | Ewe | ee | Google NMT draft adapter prepared; native review needed |
| Benin | French | fr | Core UI expanded; country fulfilment remains separate |
| Benin | Fon | fon | Human translation workflow; not listed in the verified Google Cloud NMT language table |
| Benin | Yoruba | yo | Draft adapter prepared; native review needed |
| Ghana | Akan / Twi | ak | Google uses ak for Twi (Akan); draft adapter prepared |

Kabiyè, Nigerian Pidgin and other regional languages require their own verified coverage/review decisions; none are presented as implemented.

## Third-party integration

Google Cloud Translation Basic v2 NMT is implemented as an optional build-time draft generator in `scripts/translate-marketplace.mjs`. NMT supports the listed ha/ig/yo/ee/ak codes; Google's Translation LLM has a different support matrix, so do not assume interchangeable coverage.

Default command is a dry run: `node scripts/translate-marketplace.mjs --target=yo`. It reports public UI string counts and sends nothing externally. Executing requires the explicit `--execute` flag and a locally configured `GOOGLE_TRANSLATE_API_KEY`. No provider account, billing or paid translation requests were activated in this session. The server key is never bundled into the app. Only the repository's public UI labels are sent; customer details, addresses, credentials, messages, orders and admin content are excluded.

Generated outputs are saved under `src/language/drafts/` with `reviewed: false`. They are not imported into i18next or exposed as selectable languages. A native reviewer must verify terminology, diacritics, interpolation, units and checkout text before promotion. Backend content locale support must be aligned before enabling a new locale; do not send unsupported UI locale codes directly to Laravel.

Weblate can manage these JSON files and review workflow, including manual Fon translation. A hosted/self-hosted Weblate instance was not provisioned. JSON files remain usable without any runtime translation service or per-visit API charge.

Primary references checked:
- https://docs.cloud.google.com/translate/docs/languages
- https://docs.cloud.google.com/translate/docs/reference/rest/v2/translate
- https://docs.weblate.org/en/latest/formats/json.html

Remaining work: native translations/review for the local languages, provider credentials if machine drafts are desired, secondary-screen French coverage, backend product/content locale alignment, and a separate Benin market-readiness assessment. Do not describe the local languages as live translations yet.
