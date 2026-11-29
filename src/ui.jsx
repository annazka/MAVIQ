import { useCopy, useLocale } from './i18n.js';
import { ArrowDownLeft, ArrowUpRight, CircleAlert, Coins, Package, ReceiptText, Repeat2, ShoppingBag, Wallet } from 'lucide-react';
import { transactionLabel, types } from '../lib/ledger.js';

function formats(locale) {
  const rupiah = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const short = new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short' });
  const full = new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
  const time = new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });
  return {
    money: value => (Number(value) < 0 ? '−' : '') + 'Rp' + rupiah.format(Math.abs(Number(value))),
    amount: value => number.format(Number(value)),
    shortDate: date => short.format(new Date(date)),
    dateLabel: day => full.format(new Date(day + 'T12:00:00Z')),
    clock: date => time.format(new Date(date)) + ' WIB'
  };
}

const localizedFormats = { en: formats('en-GB'), id: formats('id-ID') };
export const useFormats = () => localizedFormats[useLocale()];

export function Button({ icon: Icon, children, variant = 'secondary', className = '', ...props }) {
  return <button type="button" className={'button ' + variant + ' ' + className} {...props}>{Icon && <Icon size={17} aria-hidden="true" />}{children}</button>;
}

export function Empty({ icon: Icon = ReceiptText, title, children }) {
  return <div className="empty"><span className="tile mint"><Icon size={22} /></span><strong>{title}</strong>{children && <p>{children}</p>}</div>;
}

export const entryStyle = {
  sale: [ArrowDownLeft, 'mint'],
  purchase: [ShoppingBag, 'amber'],
  expense: [Wallet, 'lavender'],
  adjustment: [Package, 'slate'],
  reversal: [Repeat2, 'slate'],
  opening: [Coins, 'mint']
};

export function TransactionTable({ entries, allEntries, onOpen }) {
  const t = useCopy();
  const locale = useLocale();
  const { money, shortDate } = useFormats();
  if (!entries.length) return <Empty title={t('No transactions yet')}>{t('Confirmed transactions will appear here.')}</Empty>;
  return <div className="table-container"><table className="transactions">
    <thead><tr><th scope="col">{t('Transaction')}</th><th scope="col">{t('Date')}</th><th scope="col">Status</th><th scope="col">{t('Amount')}</th></tr></thead>
    <tbody>{entries.map(entry => {
      const [Icon, tone] = entryStyle[entry.type] || entryStyle.opening;
      return <tr key={entry.id}>
        <td><button className="transaction-link" onClick={() => onOpen(entry)}>
          <span className={'tile ' + tone}><Icon size={17} /></span>
          <span className="transaction-name"><strong>{transactionLabel(entry, allEntries, locale)}</strong><small>{t(types[entry.type] || 'Opening stock')}<span className="mobile-date"> · {shortDate(entry.at)}</span></small></span>
        </button></td>
        <td className="muted">{shortDate(entry.at)}</td>
        <td><span className={'status ' + (entry.cancelled ? 'cancelled' : 'confirmed')}><i />{entry.cancelled ? t('Reversed') : t('Recorded')}</span></td>
        <td className={'transaction-value ' + (Number(entry.cash) > 0 ? 'positive' : '')}>{Number(entry.cash) > 0 ? '+' : ''}{money(entry.cash)}</td>
      </tr>;
    })}</tbody>
  </table></div>;
}

export function StockList({ list, onOpen }) {
  const t = useCopy();
  const { amount } = useFormats();
  if (!list.length) return <Empty icon={Package} title={t('Stock levels are within range')}>{t('Ingredients at or below their minimum stock level will appear here.')}</Empty>;
  return <div className="stock-list">{list.map(item => <button className="stock-row" key={item.id} onClick={() => onOpen(item)}>
    <span className="tile amber"><CircleAlert size={17} /></span>
    <span><strong>{item.name}</strong><small>{t('Minimum ')}{amount(item.minimum)} {item.unit}</small></span>
    <b>{amount(item.quantity)} {item.unit}</b>
  </button>)}</div>;
}

export function Delta({ current, previous }) {
  const t = useCopy();
  const { amount } = useFormats();
  if (!Number(previous)) return <small className="metric-context">{t('In this period')}</small>;
  const difference = (Number(current) - Number(previous)) / Math.abs(Number(previous)) * 100;
  const Up = difference >= 0 ? ArrowUpRight : ArrowDownLeft;
  return <small className="metric-context"><span className={'delta ' + (difference >= 0 ? 'gain' : 'decline')}><Up size={13} />{amount(Math.abs(difference))}%</span>{t(' vs previous period')}</small>;
}
