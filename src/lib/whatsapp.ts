import { Product, QuoteItem, ProductVariation } from '@/types';
import { STORE_CONFIG, SITE_URL } from './store-config';

const WHATSAPP_BASE_URL = 'https://wa.me';

export type WhatsAppGeneralContext =
  | 'header'
  | 'floating'
  | 'footer'
  | 'banner-orcamento'
  | 'profissionais';

/**
 * Formata um valor numérico para Moeda Brasileira (R$)
 */
export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Sob consulta';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Calcula a faixa de preços (mínimo e máximo) considerando variações do produto
 */
export function getProductPriceRange(product: Product): {
  min: number | null;
  max: number | null;
  hasRange: boolean;
} {
  if (product.variations && product.variations.length > 0) {
    const prices = product.variations
      .map((v) => (v.price !== undefined && v.price !== null ? v.price : product.price))
      .filter((p): p is number => p !== null && p !== undefined);

    if (prices.length > 0) {
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      return { min, max, hasRange: min !== max };
    }
  }

  return { min: product.price, max: product.price, hasRange: false };
}

/**
 * Formata moeda com espaço comum (evita NBSP \u00A0 que pode falhar em alguns clientes WhatsApp)
 */
function formatWhatsAppCurrency(value: number | null | undefined): string {
  return formatCurrency(value).replace(/\u00A0/g, ' ');
}

/**
 * Remove caracteres que podem quebrar a formatação *negrito* / _itálico_ / ~tachado~ no WhatsApp
 */
function sanitizeWhatsAppText(text: string): string {
  return text
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Formata quantidade numérica no padrão brasileiro (ex: 1,5 ou 10)
 */
function formatQuantity(qty: number): string {
  return String(qty).replace('.', ',');
}

/**
 * Monta URL oficial do WhatsApp (wa.me) com mensagem devidamente codificada
 */
export function buildWhatsAppUrl(message: string): string {
  const cleanMessage = message.trim();
  return `${WHATSAPP_BASE_URL}/${STORE_CONFIG.whatsapp}?text=${encodeURIComponent(cleanMessage)}`;
}

const GENERAL_MESSAGES: Record<WhatsAppGeneralContext, string> = {
  header: [
    `Olá, equipe ${STORE_CONFIG.shortName}!`,
    'Vim pelo site e gostaria de falar com um vendedor.',
  ].join('\n'),
  floating: [
    `Olá, equipe ${STORE_CONFIG.shortName}!`,
    'Vim pelo site e gostaria de tirar uma dúvida sobre materiais para minha obra.',
  ].join('\n'),
  footer: [
    `Olá, equipe ${STORE_CONFIG.shortName}!`,
    'Vim pelo site e gostaria de solicitar um atendimento.',
  ].join('\n'),
  'banner-orcamento': [
    `Olá, equipe ${STORE_CONFIG.shortName}!`,
    'Vim pelo site e gostaria de enviar minha lista de materiais para orçamento.',
  ].join('\n'),
  profissionais: [
    `Olá, equipe ${STORE_CONFIG.shortName}!`,
    'Sou profissional da construção civil e gostaria de enviar minha lista de materiais para orçamento.',
  ].join('\n'),
};

/**
 * Gera URL padronizada do WhatsApp para botões gerais de atendimento da loja
 */
export function getGeneralWhatsAppUrl(context: WhatsAppGeneralContext): string {
  return buildWhatsAppUrl(GENERAL_MESSAGES[context]);
}

/**
 * Gera a URL do WhatsApp para solicitação de orçamento/compra de um produto individual
 */
export function getProductWhatsAppUrl(
  product: Product,
  currentUrl?: string,
  selectedVariation?: ProductVariation,
  quantity?: number
): string {
  const priceToUse =
    selectedVariation &&
    selectedVariation.price !== undefined &&
    selectedVariation.price !== null
      ? selectedVariation.price
      : product.price;

  const priceText =
    priceToUse !== null ? formatWhatsAppCurrency(priceToUse) : 'Sob consulta';
  const urlText = currentUrl || `${SITE_URL}/produto/${product.slug}`;
  const effectiveSku = sanitizeWhatsAppText(
    selectedVariation ? selectedVariation.sku : product.sku
  );
  const effectiveUnit = sanitizeWhatsAppText(product.unit);
  const productName = sanitizeWhatsAppText(product.name);
  const brandName = sanitizeWhatsAppText(product.brand);

  const messageLines = [
    `Olá, equipe ${STORE_CONFIG.shortName}!`,
    'Gostaria de solicitar um orçamento pelo site:',
    '',
    `*Produto:* ${productName}`,
  ];

  if (selectedVariation) {
    const varLabel = sanitizeWhatsAppText(product.variationType || 'Opção');
    const varName = sanitizeWhatsAppText(selectedVariation.name);
    messageLines.push(`*${varLabel}:* ${varName}`);
  }

  if (quantity && quantity > 0) {
    messageLines.push(`*Quantidade:* ${formatQuantity(quantity)} (${effectiveUnit})`);
  }

  messageLines.push(
    `*Código (SKU):* ${effectiveSku}`,
    `*Marca:* ${brandName}`,
    `*Valor unitário:* ${priceText} (${effectiveUnit})`
  );

  if (quantity && quantity > 1 && priceToUse !== null) {
    messageLines.push(
      `*Subtotal estimado:* ${formatWhatsAppCurrency(priceToUse * quantity)}`
    );
  }

  messageLines.push(
    `*Link:* ${urlText}`,
    '',
    '*Retirada na loja ou bairro/cidade (Franca e região):*'
  );

  return buildWhatsAppUrl(messageLines.join('\n'));
}

/**
 * Gera a URL do WhatsApp para orçamento com múltiplos itens da "Lista de Orçamento"
 */
export function getQuoteListWhatsAppUrl(
  items: QuoteItem[],
  customerBairro?: string
): string {
  if (items.length === 0) return '';

  let totalEstimado = 0;

  const itemsList = items
    .map((item, index) => {
      const itemPrice =
        item.selectedVariation &&
        item.selectedVariation.price !== undefined &&
        item.selectedVariation.price !== null
          ? item.selectedVariation.price
          : item.product.price;

      if (itemPrice !== null) {
        totalEstimado += itemPrice * item.quantity;
      }

      const priceText =
        itemPrice !== null
          ? formatWhatsAppCurrency(itemPrice * item.quantity)
          : 'Sob consulta';
      const effectiveSku = sanitizeWhatsAppText(
        item.selectedVariation ? item.selectedVariation.sku : item.product.sku
      );
      const effectiveUnit = sanitizeWhatsAppText(item.product.unit);
      const productName = sanitizeWhatsAppText(item.product.name);
      const varSuffix = item.selectedVariation
        ? ` - ${sanitizeWhatsAppText(item.selectedVariation.name)}`
        : '';

      return [
        `${index + 1}. *${productName}${varSuffix}*`,
        `- Quantidade: ${formatQuantity(item.quantity)} (${effectiveUnit})`,
        `- Código (SKU): ${effectiveSku}`,
        `- Subtotal estimado: ${priceText}`,
      ].join('\n');
    })
    .join('\n\n');

  const cleanBairro = customerBairro ? sanitizeWhatsAppText(customerBairro) : '';

  const messageLines = [
    `Olá, equipe ${STORE_CONFIG.shortName}!`,
    'Gostaria de solicitar um orçamento para minha *Lista de Orçamento* montada pelo site:',
    '',
    itemsList,
    '',
  ];

  if (totalEstimado > 0) {
    messageLines.push(`*Total estimado:* ${formatWhatsAppCurrency(totalEstimado)}`);
  }

  messageLines.push(
    cleanBairro
      ? `*Local de entrega:* ${cleanBairro}`
      : '*Retirada na loja ou entrega:* Franca e região',
    '',
    'Aguardo o retorno com a confirmação dos valores e prazo. Obrigado!'
  );

  return buildWhatsAppUrl(messageLines.join('\n'));
}
