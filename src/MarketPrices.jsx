import { useCopy, useLocale } from './i18n.js';
import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, CalendarDays, ChevronDown, CircleAlert, ExternalLink, MapPin, Minus, RefreshCw, Store, Wheat } from 'lucide-react';
import { dayOffset, jakartaDay } from '../lib/ledger.js';
import { marketSource } from '../lib/market-prices.js';
import { Button, Empty, useFormats } from './ui.jsx';

const cacheKey = 'maviq-market-latest-v1';
const commodityNames = {
  cat_1: 'Rice', cat_2: 'Chicken', cat_3: 'Beef', cat_4: 'Chicken eggs', cat_5: 'Shallots',
  cat_6: 'Garlic', cat_7: 'Red chilies', cat_8: 'Bird’s eye chilies', cat_9: 'Cooking oil', cat_10: 'Granulated sugar',
  com_1: 'Economy rice I', com_2: 'Economy rice II', com_3: 'Medium-grade rice I', com_4: 'Medium-grade rice II',
  com_5: 'Premium rice I', com_6: 'Premium rice II', com_7: 'Fresh chicken', com_8: 'Grade 1 beef',
  com_9: 'Grade 2 beef', com_10: 'Fresh chicken eggs', com_11: 'Medium shallots', com_12: 'Medium garlic',
  com_13: 'Large red chilies', com_14: 'Curly red chilies', com_15: 'Green bird’s eye chilies',
  com_16: 'Red bird’s eye chilies', com_17: 'Bulk cooking oil', com_18: 'Branded cooking oil I',
  com_19: 'Branded cooking oil II', com_20: 'Premium sugar', com_21: 'Local sugar'
};

function cached(region, date) {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    if (saved?.region.id === region && saved.requestedDate === date) return saved;
  } catch {}
  return null;
}

function retain(data) {
  try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch {}
}

function PriceChange({ latest, previous }) {
  const t = useCopy();
  const { dateLabel, money } = useFormats();
  if (!latest || !previous) return <span className="muted">—</span>;
  const difference = latest.price - previous.price;
  const Icon = difference > 0 ? ArrowUpRight : difference < 0 ? ArrowDownRight : Minus;
  return <span className={'market-change ' + (difference > 0 ? 'higher' : difference < 0 ? 'lower' : '')}
    title={t('Compared with ') + dateLabel(previous.date)}>
    <Icon size={14} /> {difference ? (difference > 0 ? '+' : '−') + money(Math.abs(difference)) : t('No change')}
  </span>;
}

export default function MarketPrices() {
  const t = useCopy();
  const locale = useLocale();
  const { clock, dateLabel, money, shortDate } = useFormats();
  const commodityName = item => locale === 'en' ? commodityNames[item.id] ?? item.name : item.name;
  const regionName = item => item?.id === 'national' ? t('National') : item?.name;
  const today = jakartaDay();
  const [region, setRegion] = useState('national');
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState('all');
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [regions, setRegions] = useState(() => cached('national', today)?.regions || [{ id: 'national', name: 'National' }]);
  const matches = result?.region === region && result.date === date && result.revision === revision;
  const loading = !matches;
  const data = matches ? result.data : null;
  const error = matches ? result.error : '';
  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ region, date });
    fetch('/api/market-prices?' + query, { signal: controller.signal })
      .then(async response => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.items) throw new Error(payload?.error || 'Market prices are temporarily unavailable.');
        return payload;
      })
      .then(payload => {
        if (controller.signal.aborted) return;
        setRegions(payload.regions);
        retain(payload);
        setResult({ region, date, revision, data: payload, error: '' });
      })
      .catch(failure => {
        if (controller.signal.aborted) return;
        setResult({ region, date, revision, data: cached(region, date), error: failure.message });
      });
    return () => controller.abort();
  }, [region, date, revision]);

  const categories = data?.items.filter(item => !item.category) || [];
  const items = data?.items.filter(item => filter === 'all' ? !item.category : item.category === filter) || [];
  const source = data?.source || marketSource;
  const daysOld = items.some(item => item.latest && item.latest.date < date);
  const latest = items.map(item => item.latest?.date).filter(Boolean).sort().at(-1);
  return <>
    <div className="dashboard-title subpage" data-enter>
      <div><div className="current-date"><Store size={15} />{t('Traditional markets')}</div><h1>{t('Staple food prices')}</h1>
        <p>{t('Track daily reference prices in your region.')}</p></div>
      <Button icon={RefreshCw} disabled={loading} onClick={() => setRevision(value => value + 1)}>{loading ? t('Loading prices…') : t('Refresh')}</Button>
    </div>
    <section className="panel list-panel market-panel" aria-busy={loading}>
      <div className="section-heading"><div><h2>{t('Market prices')}</h2><p>{regionName(data?.region || regions.find(item => item.id === region))} · {dateLabel(date)}</p></div>
        {latest && <span className={'status ' + (latest === date && !error ? 'confirmed' : 'attention')}><i />{error ? t('Cached data') : latest === date ? t('Available') : t('Latest available')}</span>}
      </div>
      <div className="filters market-filters">
        <label className="filter"><MapPin size={16} /><select aria-label={t('Price region')} value={region} onChange={event => setRegion(event.target.value)}>{regions.map(item => <option key={item.id} value={item.id}>{regionName(item)}</option>)}</select><ChevronDown size={14} /></label>
        <label className="filter"><CalendarDays size={16} /><input type="date" aria-label={t('Price date')} value={date} min={dayOffset(today, -365)} max={today} onChange={event => event.target.value && setDate(event.target.value)} /></label>
        <label className="filter"><Wheat size={16} /><select aria-label={t('Commodity')} value={filter} disabled={!categories.length} onChange={event => setFilter(event.target.value)}>
          <option value="all">{t('All commodities')}</option>{filter !== 'all' && !categories.some(item => item.id === filter) && <option value={filter}>{t('Selected commodity')}</option>}
          {categories.map(item => <option key={item.id} value={item.id}>{commodityName(item)}</option>)}</select><ChevronDown size={14} /></label>
      </div>
      {error && <p className="form-warning market-note" role="alert"><CircleAlert size={16} />{t(data ? 'The source is unavailable. These prices are from the last copy saved in your browser.' : error)}</p>}
      {daysOld && <p className="form-warning market-note"><CircleAlert size={16} />{t('Some prices are unavailable for the selected date. The table shows the latest publication date for each item.')}</p>}
      {loading ? <div className="market-loading" role="status">{t('Loading prices from PIHPS…')}</div> :
        !items.length || !items.some(item => item.latest) ? <Empty icon={Wheat} title={t('Prices unavailable')}>{t('Choose another region, date, or commodity to see reference prices.')}</Empty> :
        <table className="market-table">
          <thead><tr><th scope="col">{t('Commodity')}</th><th scope="col">{t('Reference price')}</th><th scope="col">{t('Change')}</th><th scope="col">{t('Published date')}</th></tr></thead>
          <tbody>{items.map(item => <tr key={item.id}>
            <th scope="row">{commodityName(item)}<small>per {item.unit}</small>{item.latest && <small className="market-mobile-date">{shortDate(item.latest.date + 'T12:00:00Z')}</small>}</th>
            <td><strong>{item.latest ? money(item.latest.price) : '—'}</strong></td>
            <td><PriceChange latest={item.latest} previous={item.previous} /></td>
            <td>{item.latest ? dateLabel(item.latest.date) : '—'}</td>
          </tr>)}</tbody>
        </table>}
      <div className="market-source"><a href={source.url} target="_blank" rel="noreferrer">PIHPS · Bank Indonesia <ExternalLink size={13} /></a>
        {data && <span>{t('Retrieved')} {shortDate(data.fetchedAt)} · {clock(data.fetchedAt)}</span>}</div>
    </section>
  </>;
}
