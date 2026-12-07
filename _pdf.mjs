// Books a consultation, downloads the PDF receipt and verifies the file.
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PROFILE = 'C:/Users/SIAM/.tmp-law/prof3';
const DL = 'C:/Users/SIAM/.tmp-law/downloads';
const OUT = 'C:/Users/SIAM/.tmp-law';
const PORT = 9224;
const BASE = 'http://localhost:5199';

rmSync(DL, { recursive: true, force: true });
mkdirSync(DL, { recursive: true });
mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  '--window-size=1440,1200', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(path) {
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}${path}`); if (r.ok) return await r.json(); } catch {}
    await sleep(250);
  }
  throw new Error('CDP unreachable');
}

const version = await getJson('/json/version');
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let id = 0;
const pending = new Map();
ws.onmessage = (evt) => {
  const m = JSON.parse(evt.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
    return;
  }
  if (m.method === 'Runtime.consoleAPICalled') {
    console.log('CONSOLE', m.params.type, m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300));
  }
  if (m.method === 'Runtime.exceptionThrown') {
    console.log('PAGE ERROR', m.params.exceptionDetails.exception?.description?.slice(0, 300));
  }
  if (m.method === 'Browser.downloadWillBegin' || m.method === 'Browser.downloadProgress') {
    console.log('DL', m.method, JSON.stringify(m.params).slice(0, 200));
  }
};
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const msgId = ++id; pending.set(msgId, { resolve, reject });
  ws.send(JSON.stringify({ id: msgId, method, params, sessionId }));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const page = (m, p) => send(m, p, sessionId);

await page('Page.enable');
await page('Runtime.enable');
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, eventsEnabled: true });

const evaluate = async (expression) => {
  const res = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description ?? 'eval failed');
  return res.result.value;
};
const goto = async (url) => { await page('Page.navigate', { url }); await sleep(2200); };
const shot = async (name) => {
  const { data } = await page('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
};
const fill = (sel, value) => evaluate(`(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
  if (!el) return 'missing ' + ${JSON.stringify(sel)};
  const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto,'value').set.call(el, ${JSON.stringify(String(value))});
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return 'ok';
})()`);
const clickText = (text) => evaluate(`(() => {
  const el = [...document.querySelectorAll('button, a')].find((b) => b.textContent.trim().startsWith(${JSON.stringify(text)}));
  if (!el) return 'missing'; el.click(); return 'clicked';
})()`);

const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

await goto(`${BASE}/appointment`);
await evaluate('localStorage.clear()');
await goto(`${BASE}/appointment`);
await fill('#lawyer', '7');
await fill('#name', 'Tahsinul Islam Siam');
await fill('#phone', '01711223344');
await fill('#nid', '1994567890123');
await fill('#address', 'House 12, Road 5, Dhanmondi, Dhaka 1209');
await fill('#date', tomorrow);
await fill('#time', '4:00 PM');
await clickText('Continue to payment');
await sleep(800);
await clickText('Visa');
await sleep(300);
await fill('#cardName', 'TAHSINUL ISLAM SIAM');
await fill('#cardNumber', '4242424242424242');
await fill('#expiry', '09/29');
await fill('#cvv', '123');
await clickText('Pay BDT');
await sleep(2600);
await shot('pdf-confirmed');

// capture the generated blob instead of relying on the headless download
await evaluate(`(() => {
  const orig = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => { window.__pdfBlob = blob; return orig(blob); };
  return 'hooked';
})()`);
console.log('download button:', await clickText('Download PDF'));
await sleep(3000);
const b64 = await evaluate(`new Promise((resolve) => {
  if (!window.__pdfBlob) return resolve('NO_BLOB');
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1]);
  r.readAsDataURL(window.__pdfBlob);
})`);
if (b64 && b64 !== 'NO_BLOB') {
  const buf = Buffer.from(b64, 'base64');
  writeFileSync(`${OUT}/receipt.pdf`, buf);
  console.log('PDF bytes:', buf.length, 'header:', buf.subarray(0, 5).toString(), 'tail:', buf.subarray(-5).toString().trim());
} else {
  console.log('no blob captured');
}
await sleep(1500);

const files = readdirSync(DL);
console.log('downloads:', files);
for (const f of files) {
  const buf = readFileSync(`${DL}/${f}`);
  console.log(f, 'bytes:', buf.length, 'header:', buf.subarray(0, 5).toString(), 'EOF:', buf.subarray(-6).toString().trim());
}

await page('Browser.close').catch(() => {});
chrome.kill();
process.exit(0);
