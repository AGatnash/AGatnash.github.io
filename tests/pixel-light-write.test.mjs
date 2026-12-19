import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const source = await readFile(new URL('../public/pixel-light/protocol.js', import.meta.url), 'utf8');
const {brightness, sendPackets} = await import('data:text/javascript,' + encodeURIComponent(source));

test('a stalled write identifies its packet and never sends the following packet', async () => {
  const packets = brightness(50);
  const writes = [];
  let finishWrite;
  const characteristic = {
    writeValueWithoutResponse(packet) {
      writes.push(packet);
      return new Promise(resolve => { finishWrite = resolve; });
    },
  };
  await assert.rejects(sendPackets(characteristic, packets, () => true, 10),
    /Packet 1 of 2: Bluetooth write timed out/);
  finishWrite();
  await new Promise(resolve => setTimeout(resolve, 120));
  assert.deepEqual(writes, [packets[0]]);
});

test('a failure on the second packet preserves the browser error', async () => {
  const packets = brightness(50);
  const characteristic = {
    async writeValueWithoutResponse(packet) {
      if (packet === packets[1]) throw new Error('GATT write failed');
    },
  };
  await assert.rejects(sendPackets(characteristic, packets, () => true),
    /Packet 2 of 2: GATT write failed/);
});
