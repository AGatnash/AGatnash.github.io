import {SERVICE, CONTROL, brightness, cct, hsi, sendPackets} from './protocol.js';
import {permittedLight, openLightPatiently, writeModes, attemptModes} from './connection.js';
const VERSION = 'v7';
const $ = id => document.getElementById(id);
let device, characteristic, busy = false, connecting = false;
const MODE_NAMES = {with: 'acknowledged', without: 'unacknowledged'};
const stored = key => { try { return localStorage.getItem(key); } catch { return null; } };
const store = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
// Shown on this page only; nothing is sent anywhere.
function log(line) { $('log').textContent += `${new Date().toLocaleTimeString()} ${line}\n`; }
const connected = () => !!device?.gatt?.connected && !!characteristic;
function render() {
  $('fieldset').disabled = !connected() || busy;
  $('connect').hidden = connected(); $('connect').disabled = connecting || busy;
  $('disconnect').hidden = !connected(); $('disconnect').disabled = busy;
}
function disconnected() {
  characteristic = undefined;
  $('status').textContent = 'Not connected';
  render();
}
function explain(error) {
  if (error.name === 'NotFoundError') return 'No light selected. Tap Connect light to try again.';
  if (error.name === 'SecurityError') return 'Bluetooth permission was blocked. Open this HTTPS page in Chrome and allow access to your light.';
  return `${error.message || 'Bluetooth command failed.'} Keep the light nearby, disconnect other devices, then reconnect.`;
}
async function connectSelected(selected) {
    if (device) device.removeEventListener('gattserverdisconnected', disconnected);
    device = selected; device.addEventListener('gattserverdisconnected', disconnected);
    $('status').textContent = 'Connecting…';
    const opened = await openLightPatiently(device, SERVICE, CONTROL, error => {
      log(`No answer from light, reconnecting: ${error.message}`);
      $('status').textContent = 'Light not answering, reconnecting…';
    });
    characteristic = opened;
    store('pixel-light-device', device.id);
    log(`Connected. Write modes: ${writeModes(characteristic).map(mode => MODE_NAMES[mode]).join(', ')}`);
    $('status').textContent = `Connected · ${device.name || 'Pixel light'}`;
    $('message').textContent = '';
}
$('connect').addEventListener('click', async () => {
  if (connecting || busy) return;
  connecting = true; render(); $('status').textContent = 'Choose your Pixel-G1s…';
  $('message').textContent = '';
  try {
    const selected = await navigator.bluetooth.requestDevice({filters: [{namePrefix: 'Pixel'}, {namePrefix: 'PIXEL'}], optionalServices: [SERVICE]});
    await connectSelected(selected);
  } catch (error) {
    characteristic = undefined; device?.gatt?.disconnect();
    $('status').textContent = 'Not connected'; $('message').textContent = explain(error);
    log(`Connect failed: ${error.name}: ${error.message}`);
  } finally { connecting = false; render(); }
});
$('disconnect').addEventListener('click', () => {
  device?.gatt?.disconnect();
  disconnected();
  $('message').textContent = '';
});
for (const [id, suffix] of [['brightness','%'],['kelvin',' K'],['hue','°'],['saturation','%']]) {
  $(id).addEventListener('input', () => { $(`${id}-value`).textContent = $(id).value + suffix; });
}
async function apply(label, build) {
  if (busy || !connected()) return;
  busy = true; render(); $('message').textContent = `Sending ${label.toLowerCase()}…`;
  try {
    const packets = build();
    const choice = $('write-mode').value;
    const modes = choice === 'auto' ? attemptModes(writeModes(characteristic), stored('pixel-light-mode')) : [choice, choice];
    for (const [attempt, mode] of modes.entries()) {
      try {
        await sendPackets(characteristic, packets, connected, 5000, mode);
        if (!connected()) throw new Error('Light disconnected before the command completed.');
        log(`${label}: sent, ${MODE_NAMES[mode]}`);
        if (choice === 'auto') store('pixel-light-mode', mode);
        break;
      } catch (error) {
        log(`${label}: ${MODE_NAMES[mode]} failed: ${error.message}`);
        // Start with the other mode next time, in case the retry below cannot connect.
        if (choice === 'auto' && attempt === 0) store('pixel-light-mode', modes[1]);
        if (attempt === modes.length - 1) throw error;
        // A stalled write blocks its connection, so retry the whole command on a new one.
        // Every command sets absolute values, so sending it twice is harmless.
        device.gatt.disconnect();
        await new Promise(resolve => setTimeout(resolve, 3000));
        await connectSelected(device);
        $('message').textContent = `Retrying ${label.toLowerCase()}…`;
      }
    }
    $('message').textContent = '';
  } catch (error) {
    device?.gatt?.disconnect();
    disconnected();
    $('message').textContent = `${label} failed. ${error.message} Reconnect and try again.`;
    log(`${label}: gave up: ${error.message}`);
  } finally { busy = false; render(); }
}
const number = id => Number($(id).value);
$('apply-brightness').addEventListener('click', () => apply('Brightness', () => brightness(number('brightness'))));
$('apply-cct').addEventListener('click', () => apply('White temperature', () => cct(number('kelvin'),number('brightness'))));
$('apply-hsi').addEventListener('click', () => apply('Colour', () => hsi(number('hue'),number('saturation'),number('brightness'))));
$('write-mode').value = stored('pixel-light-choice') || 'auto';
$('write-mode').addEventListener('change', () => store('pixel-light-choice', $('write-mode').value));
log(`Page ${VERSION}`);
navigator.userAgentData?.getHighEntropyValues(['platformVersion', 'fullVersionList', 'model']).then(info => {
  const browser = info.fullVersionList?.find(({brand}) => brand === 'Google Chrome') || info.fullVersionList?.[0];
  log(`${info.platform} ${info.platformVersion}, ${browser?.brand} ${browser?.version}, ${info.model}`);
}).catch(() => {});
$('controls').addEventListener('submit', e => e.preventDefault());
if (!window.isSecureContext || !navigator.bluetooth) {
  $('connect').disabled = true;
  $('status').textContent = 'Bluetooth unavailable';
  $('message').textContent = 'Open this page over HTTPS in Chrome on Android or a Bluetooth-enabled computer. iPhone browsers are not supported.';
} else {
  // Never open the permission picker or send settings on page load.
  connecting = true; render();
  (async () => {
    try {
      const rememberedId = stored('pixel-light-device');
      const selected = await permittedLight(navigator.bluetooth, rememberedId);
      if (selected) await connectSelected(selected);
    } catch {
      characteristic = undefined; device?.gatt?.disconnect();
      $('status').textContent = 'Not connected';
      $('message').textContent = '';
    } finally { connecting = false; render(); }
  })();
}
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
