import type { ContactContent } from './content';

export function encodeContactPayload({ email, phone, chatLabel }: ContactContent['channels']) {
  const tuple = [1, email, phone, 'mailto:', 'tel:', chatLabel ? 'https://wa.me/' : null];
  return Buffer.from(JSON.stringify(tuple), 'utf8').toString('base64');
}
