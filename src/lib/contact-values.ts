const controls = /[\p{Cc}\p{Cf}]/u;
const localPart = /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*$/i;
const domainLabel = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;

export function hasContactControls(value: string) {
  return controls.test(value);
}

export function isContactEmail(value: string) {
  const [local, domain, extra] = value.split('@');
  if (extra !== undefined || !domain || !localPart.test(local) || hasContactControls(value)) return false;
  const labels = domain.split('.');
  return labels.length >= 2 && labels.every((label) => domainLabel.test(label));
}

export function isContactPhone(value: string) {
  return !hasContactControls(value) && /^\+39(?: ?[0-9]){6,13}$/.test(value);
}
