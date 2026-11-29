import { jakartaDay, summarize } from './ledger.js';

const formatQuantity = value => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(Number(value));
const rupiah = value => new Intl.NumberFormat('en-GB', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(Number(value));

export function chatContext(ledger, now = new Date()) {
  const day = jakartaDay(now);
  const { sales, gross, cash, cashIn, cashOut, low, entries } = summarize(ledger, day, day);
  return {
    day, sales, gross, cash, cashIn, cashOut, low,
    transactionCount: entries.filter(item => item.type !== 'opening').length
  };
}

export function chatPrompts({ low, transactionCount }, now = new Date()) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(now));
  const greeting = hour < 4 || hour >= 18 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon';
  const prompts = [];
  if (low.length) {
    const first = low[0];
    const state = Number(first.quantity) === 0 ? ' is out of stock.' : ' is low in stock.';
    const others = low.length > 1 ? ' Other ingredients also need attention.' : '';
    prompts.push({ kind: 'stock', text: first.name + state + others });
  }
  prompts.push({ kind: 'greeting', text: greeting + '! How’s business today?' });
  if (!transactionCount) prompts.push({ kind: 'activity', text: 'No transactions today yet. Want to record one?' });
  prompts.push({ kind: 'help', text: 'Ask me about stock, sales, or market prices.' });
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

export function chatReply(topic, data) {
  switch (topic) {
    case 'stock': {
      if (!data.low.length) return { text: 'All ingredients are above their minimum stock level.', action: 'stock' };
      const rows = data.low.slice(0, 5).map(item => '• ' + item.name + ': ' + formatQuantity(item.quantity) + ' ' + item.unit + ' (minimum ' + formatQuantity(item.minimum) + ' ' + item.unit + ')');
      if (data.low.length > rows.length) rows.push('• See Inventory for the remaining items.');
      return { text: 'Ingredients that need attention:\n' + rows.join('\n'), action: 'stock' };
    }
    case 'market':
      return { text: 'Open Market Prices to see Bank Indonesia’s PIHPS reference prices. Filter by province, date, or commodity.', action: 'market' };
    case 'cash':
      return { text: 'Your cash balance is ' + rupiah(data.cash) + '. Today, ' + rupiah(data.cashIn) + ' came in and ' + rupiah(data.cashOut) + ' went out.', action: 'cash' };
    case 'summary':
      return {
        text: data.transactionCount ? 'Today’s net sales are ' + rupiah(data.sales) + ' and estimated gross profit is ' + rupiah(data.gross) + '.' : 'No transactions have been recorded today. Once you record one, it will appear on the dashboard.',
        action: 'dashboard'
      };
    default:
      return { text: 'Try asking about low stock, today’s sales, or your cash balance.' };
  }
}
