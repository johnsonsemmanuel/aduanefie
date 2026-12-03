const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(path, dependencies = {}, globals = {}) {
  const output = ts.transpileModule(fs.readFileSync(path, 'utf8'), {
    fileName: path,
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React },
  }).outputText;
  const exports = {};
  vm.runInNewContext(output, { exports, require: id => {
    if (!(id in dependencies)) throw new Error(`Unexpected import: ${id}`);
    return dependencies[id];
  }, ...globals });
  return exports;
}

const navigation = load('src/utils/marketplaceNavigation.js');
const welcomeProps = { props: { landingPageData: { header_title: 'Market' } } };
const entry = load('pages/index.js', { 'utils/marketplaceNavigation': navigation, './welcome': { default: () => null, getServerSideProps: async () => welcomeProps } });
const context = (query = {}, cookies = {}) => ({ query, req: { cookies } });

test('Home remains the overview, even with a saved shopping market', async () => {
  assert.equal(await entry.getServerSideProps(context()), welcomeProps);
  assert.equal(await entry.getServerSideProps(context({}, { selectedModule: '4' })), welcomeProps);
});
test('explicit market choice overrides a stale cookie', async () => {
  assert.equal((await entry.getServerSideProps(context({ module: '1' }, { selectedModule: '2' }))).redirect.destination, '/home?module=1');
});
test('returning shoppers and legacy links retain their selected catalogue', async () => {
  for (const input of [context({ module: '4' }), context({ module_id: '4' })]) {
    assert.equal((await entry.getServerSideProps(input)).redirect.destination, '/home?module=4');
  }
});
test('malformed module choices fall back safely without external redirects', async () => {
  for (const module of ['garbage', '//example.com', {}, 'undefined', '0', '-1']) {
    assert.equal((await entry.getServerSideProps(context({ module }))).redirect.destination, '/home?module=2');
  }
});
test('shopping and farming destinations have distinct active navigation', () => {
  for (const path of ['/home', '/home/nearby', '/search', '/store/12']) {
    assert.equal(navigation.isMarketplaceRoute(path), true);
    assert.equal(navigation.isLiveRoute(path), false);
  }
  for (const path of ['/live', '/farms', '/live-farming']) {
    assert.equal(navigation.isLiveRoute(path), true);
    assert.equal(navigation.isMarketplaceRoute(path), false);
  }
  assert.equal(navigation.isMarketplaceRoute('/store-registration'), false);
  assert.equal(navigation.getMarketplaceHref(undefined, '6'), '/home?module=6');
});
test('corrupted persisted module state cannot crash navigation', () => {
  const helpers = load('src/helper-functions/getCurrentModuleType.js', {}, {
    window: { localStorage: { getItem: () => '{broken' } },
  });
  assert.equal(helpers.getCurrentModuleType(), undefined);
  assert.equal(helpers.getCurrentModuleId(), undefined);
});
test('primary button colors meet WCAG normal-text contrast', () => {
  const { lightThemeOptions: { palette } } = load('src/theme/light-theme-options.js');
  const luminance = hex => {
    const channels = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255)
      .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  assert.equal(palette.primary.main, '#8B9F69');
  const pair = [luminance(palette.primary.main), luminance(palette.primary.contrastText)].sort((a,b) => a-b);
  const ratio = (pair[1] + 0.05) / (pair[0] + 0.05);
  assert.ok(ratio >= 4.5, `primary button text contrast was ${ratio}`);
});


test('preview returns stay on-site and cannot loop through the gate', () => {
  const { safeNextTarget } = load('src/utils/safeNextTarget.js', {}, { URL });
  assert.equal(safeNextTarget('/home?module=2'), '/home?module=2');
  for (const path of ['//example.com', '/\\example.com', '/coming-soon?next=/coming-soon', 'https://example.com', '/ /example.com']) {
    assert.equal(safeNextTarget(path), '/');
  }
});


test('farm discovery retains produce markets and avoids unrelated equipment/service scopes', () => {
  assert.equal(navigation.getFarmingModule('1'), '1');
  assert.equal(navigation.getFarmingModule('2'), '2');
  for (const module of ['4', '5', '6', undefined, 'grocery']) {
    assert.equal(navigation.getFarmingModule(module), '2');
  }
});


test('primary navigation follows the exact four short labels', () => {
  assert.equal(navigation.PRIMARY_NAV_ITEMS.map(item => item.label).join(' | '), 'Home | Shop | Live | Profile');
  assert.equal(navigation.PRIMARY_NAV_ITEMS.find(item => item.key === 'live').path, '/live');
  assert.equal(navigation.isMarketplaceRoute('/'), false);
  assert.equal(navigation.isMarketplaceRoute('/welcome'), false);
});

test('catalogue waits for the requested market instead of showing stale selection', () => {
  const module = { id: 2, slug: 'wholesale', module_type: 'grocery' };
  for (const identifier of [2, '2', 'wholesale', 'grocery']) {
    assert.equal(navigation.matchesMarketplaceModule(identifier, module), true);
  }
  for (const identifier of [1, 'equipment', null, undefined]) {
    assert.equal(navigation.matchesMarketplaceModule(identifier, module), false);
  }
  assert.equal(navigation.matchesMarketplaceModule('2', null), false);
});

test('search distinguishes location requirements from empty results and other failures', () => {
  const { searchNeedsLocation } = load('src/utils/searchFailure.js');
  for (const code of ['longitude-latitude', 'zoneId']) {
    assert.equal(searchNeedsLocation({ response: { data: { errors: [{ code }] } } }), true);
  }
  for (const error of [null, {}, { response: { data: { errors: [] } } }, { response: { data: { errors: [{ code: 'Unauthorized' }] } } }]) {
    assert.equal(searchNeedsLocation(error), false);
  }
});

test('API location validation keys become readable messages without changing other errors', () => {
  const { apiErrorMessage } = load('src/utils/apiErrorMessage.js');
  assert.equal(apiErrorMessage('messages.longitude-latitude_required'), 'Choose a delivery location to continue.');
  assert.equal(apiErrorMessage('messages.zone_id_required'), 'Choose a delivery location to check availability.');
  assert.equal(apiErrorMessage('Account is inactive'), 'Account is inactive');
  assert.equal(apiErrorMessage(undefined), 'Something went wrong. Please try again.');
});

test('single API failures show one readable message and expired sessions still clear', () => {
  const messages = [], routes = [], removed = [];
  const { apiErrorMessage } = load('src/utils/apiErrorMessage.js');
  const api = load('src/api-manage/api-error-response/ErrorResponses.js', {
    'utils/apiErrorMessage': { apiErrorMessage },
    'react-hot-toast': { default: { error: message => messages.push(message) } },
    i18next: { t: value => value },
    'next/router': { default: { push: value => routes.push(value) } },
  }, { window: { localStorage: { getItem: () => 'expired', removeItem: key => removed.push(key) } } });
  api.onSingleErrorResponse({ message: 'Request failed with status code 403', response: { status: 403, data: { message: 'messages.longitude-latitude_required' } } });
  assert.deepEqual(messages, ['Choose a delivery location to continue.']);
  messages.length = 0;
  api.onSingleErrorResponse({ response: { status: 401, data: { message: 'Unauthorized' } } });
  assert.deepEqual(removed, ['token']);
  assert.deepEqual(routes, ['/home']);
  assert.equal(messages.length, 1);
});

const groups = load('src/utils/marketplaceGroups.js');
test('six legacy catalogues consolidate into three markets without losing supporting IDs', () => {
  const input = [
    { id: 4, module_type: 'ecommerce' }, { id: 1, module_type: 'grocery' },
    { id: 2, module_type: 'grocery' }, { id: 5, module_type: 'pharmacy' },
    { id: 7, module_type: 'parcel' }, { id: 6, module_type: 'service' },
  ];
  const result = groups.groupMarketplaceModules(input);
  assert.equal(result.map(g => g.title).join(','), 'Nearby Market,Bulk,Cross Border');
  assert.equal(result[0].module.id, 1);
  assert.equal(result[1].module.id, 2);
  assert.equal(result[0].supportingModules.map(m => m.id).join(','), '5,6');
  assert.equal(result[1].supportingModules.map(m => m.id).join(','), '4,7');
  assert.equal(result[2].href, '/trade');
  assert.equal(input.length, 6);
});
test('unavailable markets never substitute an unrelated catalogue', () => {
  const result = groups.groupMarketplaceModules([{ id: 4, module_type: 'ecommerce' }]);
  assert.equal(result[0].module, undefined);
  assert.equal(result[1].module, undefined);
  assert.equal(result[1].supportingModules[0].id, 4);
});
test('zone availability handles stored string IDs and numeric backend IDs consistently', () => {
  const zones = load('src/components/module-select/moduleZone.js', {
    'helper-functions/moduleFilter': { filterOutRiderShareModules: value => value || [] },
  }, { window: {}, localStorage: { getItem: () => '["3"]' } });
  assert.equal(zones.zoneWiseModule([{id:1,zones:[{id:3}]},{id:2,zones:[{id:4}]}]).map(m=>m.id).join(','), '1');
});

const placeDetails = load('src/utils/normalizePlaceDetails.js');
test('both Google Places response formats resolve the same usable pin', () => {
  for (const payload of [
    { location: {latitude:5.62,longitude:-0.17} },
    { result: {geometry: {location: {lat:5.62,lng:-0.17}}} },
  ]) {
    const result = placeDetails.normalizePlaceDetails(payload);
    assert.equal(result.location.latitude, 5.62);
    assert.equal(result.location.longitude, -0.17);
  }
  for (const payload of [{error:{}}, {}, {location:{latitude:null,longitude:null}}, {location:{latitude:100,longitude:0}}]) assert.equal(placeDetails.normalizePlaceDetails(payload),null);
});

const suggestions = load('src/utils/normalizePlaceSuggestions.js');
test('welcome and map suggestions support both active API formats', () => {
  const modern = suggestions.normalizePlaceSuggestions({suggestions:[{placePrediction:{placeId:'mall',structuredFormat:{mainText:{text:'Accra Mall'},secondaryText:{text:'Ghana'}}}}]});
  const legacy = suggestions.normalizePlaceSuggestions({predictions:[{place_id:'mall',description:'Accra Mall, Ghana'}]});
  assert.equal(modern[0].place_id,legacy[0].place_id);
  assert.equal(modern[0].description,legacy[0].description);
  assert.equal(suggestions.normalizePlaceSuggestions({}).length,0);
});

const moduleParams = load('src/utils/moduleParamManager.js');
test('markets sharing a grocery type retain distinct route identifiers', () => {
  assert.equal(moduleParams.getModuleIdentifier({id:1,module_type:'grocery'}),1);
  assert.equal(moduleParams.getModuleIdentifier({id:2,module_type:'grocery'}),2);
  assert.equal(moduleParams.getModuleIdentifier({id:2,slug:'bulk',module_type:'grocery'}),'bulk');
});

function recommendationQuery({ customerId, token = null, zone = '[1]', lat = 5.6 } = {}) {
  const storage = { zoneid: zone, currentLatLng: JSON.stringify({lat,lng:-.17}) };
  const hooks = load('src/api-manage/hooks/react-query/useGetForYouItems.js', {
    '../../getApiContent': load('src/api-manage/getApiContent.ts'),
    '../../ApiRoutes': {for_you_items_api:'/api/v1/items/for-you'},
    'helper-functions/validLocation': {readCurrentLocation: raw => JSON.parse(raw)},
    'helper-functions/marketZone': {getActiveCountry: () => 'GH'},
    'react-redux': {useSelector: fn => fn({profileInfo:{profileInfo:{id:customerId}}})},
    'react-query': {useQuery: (key, fetch, options) => ({key, fetch, options})},
    '../../MainApi': {default:{get: async () => ({data:{identical_code:200,errors:[],content:{items:[{id:42}]}}})}},
    'helper-functions/getModuleId': {getModuleId: () => 2},
    'helper-functions/getToken': {getToken: () => token},
  }, {URLSearchParams,window:{},localStorage:{getItem:key => storage[key] || null}});
  return hooks.useGetForYouItems();
}
test('recommendations isolate customer and location caches', () => {
  const first = recommendationQuery({token:'test-session',customerId:1});
  const second = recommendationQuery({token:'test-session',customerId:2});
  const moved = recommendationQuery({token:'test-session',customerId:1,lat:6.7});
  assert.notEqual(JSON.stringify(first.key),JSON.stringify(second.key));
  assert.notEqual(JSON.stringify(first.key),JSON.stringify(moved.key));
  assert.equal(recommendationQuery({token:'test-session'}).options.enabled,false);
  assert.equal(recommendationQuery({zone:null}).options.enabled,false);
});
test('recommendations accept the standard API response envelope', async () => {
  assert.equal((await recommendationQuery().fetch()).items[0].id,42);
});

const discovery = load('src/utils/discoveryItems.js');
test('discovery removes featured and repeated IDs while retaining distinct pack listings', () => {
  const result = discovery.uniqueDiscoveryItems([{id:1},{id:2},{id:'2'},{id:3}], [{id:'1'}]);
  assert.equal(result.map(x=>x.id).join(','),'2,3');
});
const localeSelection = load('src/utils/localeSelection.js');
test('language labels resolve the selected country and support language-only choices', () => {
  const options = [{languageCode:'en',languageName:'English'},{languageCode:'fr',languageName:'Français'},{languageCode:'en',countryCode:'GH',languageName:'English (Ghana)'},{languageCode:'en',countryCode:'NG',languageName:'English (Nigeria)'}];
  assert.equal(localeSelection.resolveLanguageOption(options,'en','NG').languageName,'English (Nigeria)');
  assert.equal(localeSelection.resolveLanguageOption(options,'fr','NG').countryCode,undefined);
});
test('French marketplace strings cover the complete exported core-flow catalogue', () => {
  const en = JSON.parse(fs.readFileSync('src/language/marketplace/en.json'));
  const fr = JSON.parse(fs.readFileSync('src/language/marketplace/fr.json'));
  assert.equal(Object.keys(en).every(key => typeof fr[key] === 'string' && fr[key].length > 0),true);
});

test('language-only preferences never request country/location writes', () => {
  const french = localeSelection.localePreferenceChange({languageCode:'fr'},'GH');
  assert.equal(french.changeCountry,false);
  assert.equal(french.country,'GH');
  const nigeria = localeSelection.localePreferenceChange({languageCode:'en',countryCode:'NG'},'GH');
  assert.equal(nigeria.changeCountry,true);
  assert.equal(nigeria.country,'NG');
});

const displayedLanguages = load('src/components/header/top-navbar/language/languageList.js');
test('language menu has only two language-only choices and no flags', () => {
  assert.deepEqual(Array.from(displayedLanguages.languageList, item => item.languageCode), ['en','fr']);
  assert.ok(displayedLanguages.languageList.every(item => !item.countryCode && !item.countryFlag));
});
