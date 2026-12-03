// Build-time public UI strings only; never customer/product/order data.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
const target = process.argv.find(arg => arg.startsWith('--target='))?.split('=')[1];
if (!['fr','ha','ig','yo','ee','ak'].includes(target)) throw new Error('Choose --target=fr|ha|ig|yo|ee|ak. Fon requires reviewed human translation.');
const strings = JSON.parse(await readFile(new URL('../src/language/marketplace/en.json', import.meta.url), 'utf8'));
const keys = Object.keys(strings);
if (!process.argv.includes('--execute')) {
  console.log(JSON.stringify({mode:'dry-run',target,strings:keys.length,characters:Object.values(strings).join('').length,provider:'Google Cloud Translation NMT',reviewRequired:true})); process.exit(0);
}
if (!process.env.GOOGLE_TRANSLATE_API_KEY) throw new Error('Set GOOGLE_TRANSLATE_API_KEY locally; never in browser code.');
const response = await fetch('https://translation.googleapis.com/language/translate/v2', {
  method:'POST',headers:{'Content-Type':'application/json','X-goog-api-key':process.env.GOOGLE_TRANSLATE_API_KEY},
  body:JSON.stringify({q:Object.values(strings),source:'en',target,format:'text',model:'nmt'}),signal:AbortSignal.timeout(30000),
});
if (!response.ok) throw new Error(`Translation provider returned HTTP ${response.status}`);
const translations = (await response.json()).data?.translations;
if (!Array.isArray(translations) || translations.length !== keys.length) throw new Error('Incomplete response; nothing saved.');
const output = {locale:target,reviewed:false,provider:'Google Cloud Translation NMT',translation:Object.fromEntries(keys.map((key,index)=>[key,translations[index].translatedText]))};
await mkdir(new URL('../src/language/drafts/',import.meta.url),{recursive:true});
await writeFile(new URL(`../src/language/drafts/${target}.json`,import.meta.url),JSON.stringify(output,null,2)+'\n');
console.log('Draft saved for language review; not published to the selector.');
