import { isContactEmail, isContactPhone } from '../lib/contact-values';

// Numeric ASCII keeps the decoded protocols out of the shipped script.
const prefixes = [
  [109, 97, 105, 108, 116, 111, 58],
  [116, 101, 108, 58],
  [104, 116, 116, 112, 115, 58, 47, 47, 119, 97, 46, 109, 101, 47],
];

export function decodeContactPayload(encoded: string, hasChat: boolean) {
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) {
    throw new Error('Invalid contact encoding');
  }
  const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
  const tuple: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  if (!Array.isArray(tuple) || tuple.length !== 6) throw new Error('Invalid contact payload');
  const [version, email, phone, mailPrefix, callPrefix, chatPrefix] = tuple;
  const [mail, call, chat] = prefixes.map((codes) => String.fromCharCode(...codes));
  if (version !== 1 || typeof email !== 'string' || typeof phone !== 'string' ||
      !isContactEmail(email) || !isContactPhone(phone) ||
      mailPrefix !== mail || callPrefix !== call || chatPrefix !== (hasChat ? chat : null)) {
    throw new Error('Invalid contact payload');
  }

  const phoneCompact = phone.replaceAll(' ', '');
  return {
    email, phone, phoneCompact,
    emailHref: mail + email,
    phoneHref: call + phoneCompact,
    chatHref: hasChat ? chat + phoneCompact.slice(1) : null,
  };
}

function addLink(row: HTMLElement, href: string, value?: string) {
  const placeholder = row.querySelector<HTMLElement>('[data-contact-link]');
  const text = placeholder?.querySelector<HTMLElement>('.text-link__label');
  if (!placeholder || !text || !placeholder.dataset.labelledby) throw new Error('Incomplete contact template');
  const link = document.createElement('a');
  link.href = href;
  link.className = placeholder.className;
  link.setAttribute('aria-labelledby', placeholder.dataset.labelledby);
  if (placeholder.dataset.describedby) link.setAttribute('aria-describedby', placeholder.dataset.describedby);
  if (placeholder.dataset.rel) link.rel = placeholder.dataset.rel;

  if (value !== undefined) {
    const at = value.indexOf('@');
    if (at < 0) {
      text.textContent = value;
    } else {
      const arrow = placeholder.querySelector('svg');
      if (!arrow) throw new Error('Incomplete contact template');
      // Keep the arrow with the final character even when the domain needs to wrap.
      const end = document.createElement('span');
      end.className = 'contact-value__end';
      end.append(value.slice(-1), arrow);
      text.replaceChildren(value.slice(0, at + 1), document.createElement('wbr'), value.slice(at + 1, -1), end);
    }
  }
  link.append(...placeholder.childNodes);
  placeholder.replaceWith(link);
}

function bindCopy(row: HTMLElement, value: string, announce: (message: string) => void, clipboard: Clipboard | undefined) {
  const button = row.querySelector<HTMLButtonElement>('[data-copy]');
  if (!button) throw new Error('Incomplete contact template');
  if (!clipboard) {
    button.remove();
    return;
  }
  button.addEventListener('click', async () => {
    let message = button.dataset.success;
    try {
      await clipboard.writeText(value);
    } catch {
      message = button.dataset.failure;
    }
    announce(message ?? '');
  });
}

export function initContacts(root: ParentNode = document) {
  if (typeof atob !== 'function' || typeof TextDecoder !== 'function' || typeof Uint8Array.from !== 'function') return;
  const container = root.querySelector<HTMLElement>('[data-contact]');
  const template = container?.querySelector<HTMLTemplateElement>('template');
  const fallback = container?.querySelector<HTMLElement>('[data-contact-fallback]');
  const status = container?.querySelector<HTMLElement>('[data-contact-status]');
  if (!container || !template?.content || !fallback || !status) return;

  try {
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    const email = fragment.querySelector<HTMLElement>('[data-channel="email"]');
    const phone = fragment.querySelector<HTMLElement>('[data-channel="phone"]');
    const chat = fragment.querySelector<HTMLElement>('[data-channel="chat"]');
    if (!email || !phone) throw new Error('Incomplete contact template');
    const values = decodeContactPayload(container.dataset.contact ?? '', !!chat);
    const clipboard = window.isSecureContext && typeof navigator.clipboard?.writeText === 'function'
      ? navigator.clipboard
      : undefined;

    addLink(email, values.emailHref, values.email);
    addLink(phone, values.phoneHref, values.phone);
    if (chat && values.chatHref) addLink(chat, values.chatHref);
    let announcement: ReturnType<typeof setTimeout>;
    const announce = (message: string) => {
      clearTimeout(announcement);
      if (status.textContent !== message) {
        status.textContent = message;
        return;
      }
      status.textContent = '';
      announcement = setTimeout(() => { status.textContent = message; }, 50);
    };
    bindCopy(email, values.email, announce, clipboard);
    bindCopy(phone, values.phoneCompact, announce, clipboard);

    const section = container.closest('section');
    const preserveAnchor = section?.matches(':target') && section.getBoundingClientRect().top >= 0;
    fallback.replaceWith(fragment);
    template.remove();
    delete container.dataset.contact;
    if (preserveAnchor) section?.scrollIntoView();
  } catch {
    fallback.textContent = container.dataset.contactError ?? fallback.textContent;
    delete container.dataset.contact;
  }
}

if (typeof document !== 'undefined') initContacts();
