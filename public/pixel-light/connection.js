export async function permittedLight(bluetooth, rememberedId) {
  if (typeof bluetooth?.getDevices !== 'function') return undefined;
  const devices = await bluetooth.getDevices();
  if (rememberedId) return devices.find(device => device.id === rememberedId);
  const lights = devices.filter(device => /^pixel-g1s$/i.test(device.name || ''));
  return lights.length === 1 ? lights[0] : undefined;
}

// Acknowledged writes come first: only they prove that the light received a packet.
export function writeModes({properties}) {
  return [properties.write && 'with', properties.writeWithoutResponse && 'without'].filter(Boolean);
}

// Two attempts at most. The second uses the other write mode when the light has one.
export function attemptModes(available, preferred) {
  const first = available.includes(preferred) ? preferred : available[0];
  return [first, available.find(mode => mode !== first) || first];
}

export async function openLight(device, serviceId, controlId, timeoutMs = 15000) {
  let expired = false;
  let timer;
  const checkDeadline = () => {
    if (expired) { device.gatt.disconnect(); throw new Error('Connection timed out. Tap Connect light to retry.'); }
  };
  const connect = async () => {
    const server = await device.gatt.connect(); checkDeadline();
    const service = await server.getPrimaryService(serviceId); checkDeadline();
    const characteristic = await service.getCharacteristic(controlId); checkDeadline();
    if (!writeModes(characteristic).length) throw new Error('This device does not accept Bluetooth writes.');
    return characteristic;
  };
  try {
    return await Promise.race([connect(), new Promise((_, reject) => {
      timer = setTimeout(() => {
        expired = true;
        device.gatt.disconnect();
        reject(new Error('Connection timed out. Tap Connect light to retry.'));
      }, timeoutMs);
    })]);
  } finally { clearTimeout(timer); }
}

// Chrome on Android reports a failed service scan as "no services found", so NotFoundError
// here usually means that the light did not answer. Drop the link and give it time to recover.
export async function openLightPatiently(device, serviceId, controlId, onRetry = () => {}, waits = [3000, 6000]) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await openLight(device, serviceId, controlId);
    } catch (error) {
      if (error.name !== 'NotFoundError') throw error;
      device.gatt.disconnect();
      if (attempt === waits.length) throw new Error('The light connected but did not answer. Unplug it for 10 seconds, then plug it in.', {cause: error});
      onRetry(error);
      await new Promise(resolve => setTimeout(resolve, waits[attempt]));
    }
  }
}
