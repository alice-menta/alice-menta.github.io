// Shared by the build-time content validator and the artifact scanner.
const protocol = /mailto:|tel:|wa\.me/i;
const emailAddress = /[a-z0-9._+%-]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9][a-z0-9-]*/i;
const binaryEmail = /[a-z0-9._+%-]{3,}@[a-z0-9-]{3,}(?:\.[a-z0-9-]+)*\.[a-z]{2,63}(?![a-z0-9-])/i;
const gap = '\\s\\u00a0\\u00ad\\u2000-\\u200f\\u2028\\u2029\\u202f\\u205f\\u2060\\u3000\\ufeff';
const separator = `[${gap}().\\-/\\\\_\\u2010-\\u2015]*`;
const digitGap = new RegExp(`(?<=\\d)[${gap}().\\-/\\\\_\\u2010-\\u2015]+(?=\\d)`, 'g');
const atWord = `[${gap}]*(?:@|[\\[({<]\\s*at\\s*[\\])}>]|[${gap}]+at[${gap}]+)[${gap}]*`;
const dotWord = `[${gap}]*(?:\\.|[\\[({<]\\s*dot\\s*[\\])}>]|[${gap}]+dot[${gap}]+)[${gap}]*`;
const bracketAt = /\s*[[({<]\s*at\s*[\])}>]\s*/gi;
const bracketDot = /\s*[[({<]\s*dot\s*[\])}>]\s*/gi;
const namedEntities = {
  amp: '&', apos: "'", colon: ':', commat: '@', dot: '.', hyphen: '-', lpar: '(',
  nbsp: ' ', period: '.', plus: '+', rpar: ')', tab: '\t',
  thinsp: '\u2009', ensp: '\u2002', emsp: '\u2003', numsp: '\u2007', puncsp: '\u2008', hairsp: '\u200a',
  nnbsp: '\u202f', zwsp: '\u200b', shy: '\u00ad', ndash: '-', mdash: '-', sol: '/', bsol: '\\',
  newline: '\n', lowbar: '_', lsqb: '[', rsqb: ']', lbrack: '[', rbrack: ']', lbrace: '{', rbrace: '}',
  lcub: '{', rcub: '}', lt: '<', gt: '>', nobreak: '\u2060', zerowidthspace: '\u200b',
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
  // Separator-free digit sequences: national number, with 39/0039/+39 prefix (digits already include the country code).
  const national = digits.startsWith('0039') ? digits.slice(4) : digits.startsWith('39') ? digits.slice(2) : digits;
  const compactPhone = national.length >= 6
    ? new RegExp('(?<![0-9])(?:0{0,2}39)?' + national + '(?![0-9])')
    : null;
  const at = knownEmail.lastIndexOf('@');
  const escape = (part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const knownObfuscatedEmail = at > 0 && at < knownEmail.length - 1
    ? new RegExp(escape(knownEmail.slice(0, at)) + atWord + knownEmail.slice(at + 1).split('.').map(escape).join(dotWord), 'i')
    : null;
  return { knownEmail, knownPhone, compactPhone, knownObfuscatedEmail };
}

// Text as a reader (or scraper) would see it: tags dropped, obfuscated at/dot restored, digit separators collapsed.
function normalisedViews(text) {
  const views = [];
  const stripped = text.includes('<') ? text.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '') : text;
  if (stripped !== text) views.push(stripped);
  const deobfuscated = stripped.replace(bracketAt, '@').replace(bracketDot, '.');
  if (deobfuscated !== stripped) views.push(deobfuscated);
  return { views, collapsed: stripped.replace(digitGap, '') };
}

function checkNormalised(text, rules, plausiblePhone) {
  const { views, collapsed } = normalisedViews(text);
  for (const view of views) {
    const rule = checkDirect(view, rules, plausiblePhone);
    if (rule) return rule;
  }
  const flat = views.at(-1) ?? text;
  if (rules.knownObfuscatedEmail?.test(flat)) return 'plain email address';
  if (rules.compactPhone?.test(collapsed)) return 'plain phone number';
  return undefined;
}

function checkDirect(value, rules, plausiblePhone) {
  if (protocol.test(value)) return 'forbidden contact scheme or domain';
  if ((rules.knownEmail && value.toLowerCase().includes(rules.knownEmail)) || (plausiblePhone ? emailAddress : binaryEmail).test(value)) return 'plain email address';
  if (rules.knownPhone?.test(value) || (plausiblePhone && hasPlausiblePhone(value))) return 'plain phone number';
  return undefined;
}

function hasPlausiblePhone(text) {
  const candidates = /(?<![\p{L}\p{N}.,/_#-])(?:\+|\()?\d(?:[ \t\u00a0\u2000-\u200a\u202f\u205f\n\r().-]*\d){5,14}(?![\p{L}\p{N}.,/_#-])/gu;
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
    const rule = checkDirect(text, rules, plausiblePhone) ?? checkNormalised(text, rules, plausiblePhone);
    if (rule) return rule;
    const decoded = decodeEscapes(text);
    if (decoded === text) break;
    text = decoded;
  }
  return undefined;
}
