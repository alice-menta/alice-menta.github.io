import { expect, test } from 'vitest';
import { contactRules, findContactLeak } from '../src/lib/contact-leaks.mjs';
import { encodeContactPayload } from '../src/lib/contact-payload';

// Fake values only: never the real CMS contact data.
const channels = {
  email: 'fake.person+cms@sample-clinic.example', phone: '+39 021 234 5678',
  emailLabel: 'Email', phoneLabel: 'Call', chatLabel: 'Chat',
};
const rules = contactRules(channels);
const scan = (text: string) => findContactLeak(text, rules);

const phoneForms: [string, string][] = [
  ['plain', '0212345678'],
  ['spaces', '021 234 5678'],
  ['with +39', '+39 021 234 5678'],
  ['with 0039', '0039 021 234 5678'],
  ['no-break spaces', '021\u00a0234\u00a05678'],
  ['thin spaces', '021\u2009234\u20095678'],
  ['narrow no-break spaces', '021\u202f234\u202f5678'],
  ['hyphens', '021-234-5678'],
  ['dots', '021.234.5678'],
  ['slashes', '021/234/5678'],
  ['line breaks', '021\n234\r\n5678'],
  ['html tags between digits', '021<span>234</span><b>5678</b>'],
  ['tags and spaces', '+39 <i>021</i> 2<wbr>34 5678'],
  ['&nbsp;', '021&nbsp;234&nbsp;5678'],
  ['&thinsp;', '021&thinsp;234&thinsp;5678'],
  ['&#8239;', '021&#8239;234&#8239;5678'],
  ['&#x202F;', '021&#x202F;234&#x202F;5678'],
  ['&#8201;', '39&#8201;021&#8201;234&#8201;5678'],
  ['numeric entity digits', '&#48;&#50;&#49;2345678'],
  ['mixed separators', '(+39)\u00a0021 / 234 . 5678'],
  ['double encoded', '021&amp;nbsp;234&amp;nbsp;5678'],
];

test.each(phoneForms)('catches the phone number split by %s', (_, text) => {
  expect(scan(`<p>Call ${text} now</p>`)).toBe('plain phone number');
});

const email = channels.email;
const [local, domain] = email.split('@');
const [host, ...tld] = domain.split('.');
const emailForms: [string, string][] = [
  ['plain', email],
  ['uppercase', email.toUpperCase()],
  ['&#64;', `${local}&#64;${domain}`],
  ['&#x40;', `${local}&#x40;${domain}`],
  ['&commat;', `${local}&commat;${domain}`],
  ['entity encoded dot', `${local}@${host}&period;${tld.join('.')}`],
  ['[at]', `${local}[at]${domain}`],
  ['(at)', `${local}(at)${domain}`],
  ['spaced [ at ]', `${local} [ at ] ${domain}`],
  ['" at "', `${local} at ${domain}`],
  ['[at] and [dot]', `${local}[at]${host}[dot]${tld.join('[dot]')}`],
  ['(at) and (dot)', `${local} (at) ${host} (dot) ${tld.join(' (dot) ')}`],
  ['" at " and " dot "', `${local} at ${host} dot ${tld.join(' dot ')}`],
  ['tags inside', `${local}<span>@</span>${host}<b>.</b>${tld.join('.')}`],
  ['percent encoded', encodeURIComponent(email)],
];

test.each(emailForms)('catches the email written as %s', (_, text) => {
  expect(scan(`<p>${text}</p>`)).toBe('plain email address');
});

test('still catches schemes and unrelated numbers/emails', () => {
  expect(scan('<a href="MAILTO:x">')).toMatch(/forbidden contact/);
  expect(scan('+44 20 7946 0958')).toBe('plain phone number');
  expect(scan('someone@elsewhere.example')).toBe('plain email address');
});

test('does not flag the encoded payload or ordinary prose and numbers', () => {
  const payload = encodeContactPayload(channels);
  expect(scan(`<div data-contact="${payload}"></div>`)).toBeUndefined();
  expect(scan('<p>Meet us at the clinic at 5 pm; reply in 24 hours.</p>')).toBeUndefined();
  expect(scan('<p>Updated 2026-12-20, 1.5 rem, 2 / 3 / 4 steps, 021 items</p>')).toBeUndefined();
  expect(scan('<p>Email</p><span>Call</span><i>Chat</i>')).toBeUndefined();
});
