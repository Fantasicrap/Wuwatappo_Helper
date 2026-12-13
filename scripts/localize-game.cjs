const fs = require('node:fs');
const path = require('node:path');

const out = process.argv[2];
const patches = path.resolve(__dirname, '../patches');
const read = name => fs.readFileSync(path.join(patches, name), 'utf8').replace(/\r\n/g, '\n');
const script = read('i18n/helper-locale.js')
 .replace('__WT_LOCALE_MESSAGES__', JSON.stringify(read('i18n/helper-en.txt')))
 .replace('__WT_LOCALE_MESSAGES_JP__', JSON.stringify(read('i18n/helper-jp.txt')))
 .replace('__WT_LOCALE_MESSAGES_TW__', () => JSON.stringify(read('i18n/helper-tw.txt')))
 .replace('__WT_LOCALE_MESSAGES_KR__', () => JSON.stringify(read('i18n/helper-kr.txt')))
 .replace('__WT_LOCALE_ENDPOINT__','null');
for (const name of ['denia-blocks.html', 'denia-falling.html']) {
 const html = read('themes/' + name);
 const init = 'document.addEventListener("DOMContentLoaded",()=>{const l=document.documentElement.lang;__wtLocale.install(document,l);},{once:true});';
 fs.writeFileSync(path.join(out, name), html.replace('</head>', '<script>'+script+'\n'+init+'</script></head>'));
}
