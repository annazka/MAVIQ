import { jakartaDay, summarize } from './ledger.js';
import { translate } from './locale.js';

export function chatContext(ledger, now = new Date()) {
  const day = jakartaDay(now);
  const { sales, gross, cash, cashIn, cashOut, low, entries } = summarize(ledger, day, day);
  return {
    day, sales, gross, cash, cashIn, cashOut, low,
    transactionCount: entries.filter(item => item.type !== 'opening').length
  };
}

export function chatPrompts({ low, transactionCount }, now = new Date(), language = 'en') {
  const t = text => translate(language, text);
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(now));
  const greeting = hour < 4 || hour >= 18 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon';
  const prompts = [];
  if (low.length) {
    const first = low[0];
    const state = t(Number(first.quantity) === 0 ? ' is out of stock.' : ' is low in stock.');
    const others = low.length > 1 ? t(' Other ingredients also need attention.') : '';
    prompts.push({ kind: 'stock', text: first.name + state + others });
  }
  prompts.push({ kind: 'greeting', text: t(greeting) + t('! How’s business today?') });
  if (!transactionCount) prompts.push({ kind: 'activity', text: t('No transactions today yet. Want to record one?') });
  prompts.push({ kind: 'help', text: t('Ask me about stock, sales, or market prices.') });
  return prompts;
}

export function chatTopic(text) {
  const question = text.toLowerCase();
  if (/market prices?|staple food prices?|harga pasar|bahan pokok|pihps/.test(question)) return 'market';
  if (/\b(stock|inventory|stok|habis|persediaan)\b/.test(question)) return 'stock';
  if (/\b(cash|kas|saldo)\b/.test(question)) return 'cash';
  if (/\b(sales|profit|revenue|summary|penjualan|laba|omzet|briefing|ringkasan)\b/.test(question)) return 'summary';
  return null;
}

export function chatReply(topic, data, language = 'en') {
  const t = text => translate(language, text);
  const locale = language === 'id' ? 'id-ID' : 'en-GB';
  const quantity = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  const rupiah = value => currency.format(Number(value));
  switch (topic) {
    case 'stock': {
      if (!data.low.length) return { text: t('All ingredients are above their minimum stock level.'), action: 'stock' };
      const rows = data.low.slice(0, 5).map(item => '• ' + item.name + ': ' + quantity.format(Number(item.quantity)) + ' ' + item.unit + ' (minimum ' + quantity.format(Number(item.minimum)) + ' ' + item.unit + ')');
      if (data.low.length > rows.length) rows.push(t('• See Inventory for the remaining items.'));
      return { text: t('Ingredients that need attention:') + '\n' + rows.join('\n'), action: 'stock' };
    }
    case 'market':
      return { text: t('Open Market Prices to see Bank Indonesia’s PIHPS reference prices. Filter by province, date, or commodity.'), action: 'market' };
    case 'cash':
      return { text: t('Your cash balance is ') + rupiah(data.cash) + t('. Today, ') + rupiah(data.cashIn) + t(' came in and ') + rupiah(data.cashOut) + t(' went out.'), action: 'cash' };
    case 'summary':
      return {
        text: data.transactionCount ? t('Today’s net sales are ') + rupiah(data.sales) + t(' and estimated gross profit is ') + rupiah(data.gross) + '.' : t('No transactions have been recorded today. Once you record one, it will appear on the dashboard.'),
        action: 'dashboard'
      };
    default:
      return { text: t('Try asking about low stock, today’s sales, or your cash balance.') };
  }
}
