export interface CardInfo {
  type: string;
  name: string;
  description: string;
}

const DOCS_URL = 'https://github.com/giampierobono/bober-terminal-cards';

export function registerCard(info: CardInfo, ctor: CustomElementConstructor): void {
  if (!customElements.get(info.type)) {
    customElements.define(info.type, ctor);
  }
  window.customCards = window.customCards || [];
  if (window.customCards.some((c) => c.type === info.type)) return;
  window.customCards.push({
    type: info.type,
    name: info.name,
    description: info.description,
    preview: true,
    documentationURL: `${DOCS_URL}#${info.type}`,
  });
}
