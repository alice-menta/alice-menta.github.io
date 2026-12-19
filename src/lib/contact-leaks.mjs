// Shared by the build-time content validator and the artifact scanner.
const protocol = /mailto:|tel:|wa\.me/i;
const emailAddress = /[a-z0-9._+%-]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9][a-z0-9-]*/i;
const binaryEmail = /[a-z0-9._+%-]{3,}@[a-z0-9-]{3,}(?:\.[a-z0-9-]+)*\.[a-z]{2,63}(?![a-z0-9-])/i;
const separator = '[ \\t\\u00a0\\u202f().-]*';
const namedEntities = {
  amp: '&', apos: "'", colon: ':', commat: '@', dot: '.', hyphen: '-', lpar: '(',
  nbsp: ' ', period: '.', plus: '+', rpar: ')', tab: '\t',
};

function decodeEscapes(value) {
  return value
    .replace(/&#(?:x([\da-f]+)|(\d+));?|&([a-z]+);/gi, (whole, hex, decimal, name) => {
      if (name) return Object.hasOwn(namedEntities, name.toLowerCase()) ? namedEntities[name.toLowerCase()] : whole;
      const point = hex ? Number.parseInt(hex, 16) : Number(decimal);
      return point <= 0x10ffff ? String.fromCodePoint(point) : whole;
    })
    .replace(/(?:%[\da-f]{2})+/gi, (run) => {
      try { return decodeURIComponent(run); } catch { return run.replace(/%([\da-f]{2})/gi, (_, byte) => String.fromCharCode(Number.parseInt(byte, 16))); }
    })
    .replace(/\\(?:u([\da-f]{4})|x([\da-f]{2}))/gi, (_, wide, byte) => String.fromCharCode(Number.parseInt(wide ?? byte, 16)));
}

export function contactRules({ email = '', phone = '' } = {}) {
  const knownEmail = email.toLowerCase();
  const digits = phone.replace(/\D/g, '');
  const flexibleDigits = (number) => [...number].join(separator);
  const knownPhone = digits
    ? new RegExp('(?<![0-9])(?:' + flexibleDigits(digits) + '|' + flexibleDigits(digits.slice(2)) + ')(?![0-9])')
    : null;
  return { knownEmail, knownPhone };
}

function checkDirect(value, rules, plausiblePhone) {
  if (protocol.test(value)) return 'forbidden contact scheme or domain';
  if ((rules.knownEmail && value.toLowerCase().includes(rules.knownEmail)) || (plausiblePhone ? emailAddress : binaryEmail).test(value)) return 'plain email address';
  if (rules.knownPhone?.test(value) || (plausiblePhone && hasPlausiblePhone(value))) return 'plain phone number';
  return undefined;
}

function hasPlausiblePhone(text) {
  const candidates = /(?<![\p{L}\p{N}.,/_#-])(?:\+|\()?\d(?:[ \t\u00a0\u202f().-]*\d){5,14}(?![\p{L}\p{N}.,/_#-])/gu;
  for (const [value] of text.matchAll(candidates)) {
    const digits = value.replace(/\D/g, '');
    if (value.startsWith('+') && digits.length >= 8) return true;
    if (digits.length >= 9 && digits.length <= 13 && !/^\d{4}-\d{2}-\d{2}$|^\d+\.\d+$/.test(value)) return true;
  }
  return false;
}

export function findContactLeak(value, rules, { plausiblePhone = true } = {}) {
  let text = value;
  for (let layer = 0; layer < 4; layer++) {
    const rule = checkDirect(text, rules, plausiblePhone);
    if (rule) return rule;
    const decoded = decodeEscapes(text);
    if (decoded === text) break;
    text = decoded;
  }
  return undefined;
}
