import { expect, test, vi } from 'vitest';
import { encodeContactPayload } from '../src/lib/contact-payload';
import { decodeContactPayload, initContacts } from '../src/scripts/contacts';

const channels = {
  email: 'sample+label@example.test', phone: '+39 021 234 5678',
  emailLabel: 'Email', phoneLabel: 'Call', chatLabel: 'Chat',
};

test('round-trips the versioned payload and retains leading zeroes', () => {
  const payload = encodeContactPayload(channels);
  expect(payload).toMatch(/^[A-Za-z0-9+/]+=*$/);
  expect(payload).not.toContain(channels.email);
  const contact = decodeContactPayload(payload, true);
  expect(contact).toEqual({
    email: channels.email, phone: channels.phone, phoneCompact: '+390212345678',
    emailHref: 'mailto:' + channels.email, phoneHref: 'tel:+390212345678',
    chatHref: 'https://wa.me/390212345678',
  });
  const withoutChat = encodeContactPayload({ ...channels, chatLabel: undefined });
  expect(decodeContactPayload(withoutChat, false).chatHref).toBeNull();
  expect(() => decodeContactPayload(withoutChat, true)).toThrow('Invalid contact payload');
});

test('rejects corrupt Base64, malformed UTF-8, arbitrary destinations and invalid tuples', () => {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64');
  const payload = encodeContactPayload(channels);
  const tuple = JSON.parse(Buffer.from(payload, 'base64').toString('utf8'));
  const invalid = [
    '!!!', Buffer.from([255, 0, 192]).toString('base64'), encode({ values: tuple }), encode([...tuple, 1]),
    encode(tuple.with(0, 2)), encode(tuple.with(1, 'a..b@example.test')),
    encode(tuple.with(1, 'a@example.test\n')), encode(tuple.with(2, '+39 123;456')),
    encode(tuple.with(3, 'javascript:')), encode(tuple.with(4, 'TEL:')),
    encode(tuple.with(5, 'https://example.test/')),
  ];
  for (const value of invalid) expect(() => decodeContactPayload(value, true)).toThrow();
});

test('leaves fallback untouched when decoding APIs are unavailable', () => {
  for (const api of ['atob', 'TextDecoder']) {
    const querySelector = vi.fn();
    vi.stubGlobal(api, undefined);
    try {
      initContacts({ querySelector } as unknown as ParentNode);
      expect(querySelector).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  }
});
