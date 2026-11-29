import { ArrowDownLeft, ArrowUpRight, Boxes, Coffee, Coins, Package, Plus, ReceiptText, ScanLine, SlidersHorizontal, Wallet } from 'lucide-react';
import { useState } from 'react';
import { dayOffset, expenseCategories, jakartaDay, productCost, summarize, unitCost } from '../lib/ledger.js';
import { amount, Button, Empty, money, TransactionTable } from './ui.jsx';

const descriptions = {
  sales: ['Sales', 'Record orders and view the cost of goods sold for each transaction.'],
  purchases: ['Purchases', 'Manage inventory purchases, receipts, and ingredient costs.'],
  stock: ['Ingredients & Inventory', 'Track ingredient availability and inventory movements.'],
  products: ['Products & Recipes', 'Manage recipes, selling prices, and estimated cost per serving.'],
  cash: ['Finances', 'Review cash flow, operating expenses, and transaction history.']
};

export default function Pages({ page, ledger, open }) {
  const [period, setPeriod] = useState('29');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [title, description] = descriptions[page];
  const today = jakartaDay();
  const from = period === 'all' ? '0000-01-01' : dayOffset(today, -Number(period));
  const snapshot = summarize(ledger, from, today);
  const largestCategory = snapshot.biggest?.[0];
  const entries = snapshot.entries.filter(row => {
    const source = row.type === 'reversal' ? ledger.entries.find(item => item.id === row.originalId) : row;
    if (page === 'sales') return source?.type === 'sale';
    if (page === 'purchases') return source?.type === 'purchase';
    return row.type !== 'opening' && (category === 'all' || source?.type === category);
  });
  const filters = ['sales', 'purchases', 'cash'].includes(page) && <div className="filters records-filters">
    <label className="filter"><SlidersHorizontal size={16} /><select aria-label="Transaction period" value={period} onChange={event => setPeriod(event.target.value)}>
      <option value="0">Today</option><option value="6">Last 7 days</option><option value="29">Last 30 days</option><option value="all">All dates</option>
    </select></label>
    {page === 'cash' && <label className="filter"><select aria-label="Transaction type" value={category} onChange={event => setCategory(event.target.value)}>
      <option value="all">All types</option><option value="sale">Sales</option><option value="purchase">Purchases</option><option value="expense">Expenses</option>
    </select></label>}
  </div>;
  return <>
    <div className="dashboard-title subpage" data-enter><div><h1>{title}</h1><p>{description}</p></div><div className="page-actions">
      {page === 'sales' && <Button variant="primary" icon={Plus} onClick={() => open('sale')}>Record sale</Button>}
      {page === 'purchases' && <><Button icon={ScanLine} onClick={() => open('purchase', { scan: true })}>Scan receipt</Button><Button variant="primary" icon={Plus} onClick={() => open('purchase')}>Record purchase</Button></>}
      {page === 'stock' && <><Button icon={SlidersHorizontal} onClick={() => open('adjustment')}>Adjust stock</Button><Button variant="primary" icon={Plus} onClick={() => open('ingredient')}>Add ingredient</Button></>}
      {page === 'products' && <Button variant="primary" icon={Plus} onClick={() => open('product')}>Add product</Button>}
      {page === 'cash' && <Button variant="primary" icon={Plus} onClick={() => open('expense')}>Record expense</Button>}
    </div></div>
    {filters}
    {page === 'cash' && <div className="metrics financial">{[
      [Wallet, 'Cash balance', snapshot.cash, 'mint'], [ArrowDownLeft, 'Cash in', snapshot.cashIn, 'lime'], [ArrowUpRight, 'Cash out', snapshot.cashOut, 'amber'],
      [Coins, 'Largest expense category', snapshot.biggest?.[1], 'blue']
    ].map(([Icon, label, value, tone]) => <div className="panel metric" key={label}><span className={'tile ' + tone}><Icon size={18} /></span><span className="metric-label">{label}</span><strong>{value === undefined ? '—' : money(value)}</strong>{label === 'Largest expense category' && <small>{expenseCategories.get(largestCategory) ?? largestCategory ?? 'No expenses yet'}</small>}</div>)}</div>}
    {filters && <section className="panel activity-card">
      <div className="section-heading"><div><h2>Transaction history</h2><p>{entries.length} matching records</p></div></div>
      <TransactionTable entries={entries.reverse()} allEntries={ledger.entries} onOpen={entry => open('detail', entry)} />
    </section>}
    {page === 'stock' && <>
      <section className="panel list-panel"><div className="section-heading"><div><h2>Ingredient inventory</h2><p>{ledger.ingredients.length} ingredients</p></div>
        <input className="search-input" type="search" placeholder="Search ingredients" aria-label="Search ingredients" value={search} onChange={event => setSearch(event.target.value)} /></div>
        {ledger.ingredients.length ? <div className="item-list">{ledger.ingredients.filter(item => item.name.toLowerCase().includes(search.toLowerCase())).map(item => <div className="list-item" key={item.id}>
          <span className="tile mint"><Package size={19} /></span><div><strong>{item.name}</strong><small>{money(unitCost(item))} / {item.unit} · Minimum {amount(item.minimum)} {item.unit}</small></div>
          <span className={'status ' + (Number(item.quantity) <= Number(item.minimum) ? 'attention' : 'confirmed')}>{amount(item.quantity)} {item.unit}{Number(item.quantity) <= Number(item.minimum) ? ' · Low stock' : ''}</span>
          <Button onClick={() => open('adjustment', { ingredientId: item.id })}>Adjust</Button>
        </div>)}
        {!ledger.ingredients.some(item => item.name.toLowerCase().includes(search.toLowerCase())) && <p className="muted">No ingredients found.</p>}</div> : <Empty icon={Boxes} title="No ingredients yet">Add ingredients with a base unit, opening stock, and unit cost.</Empty>}
      </section>
      <section className="panel activity-card page-gap"><div className="section-heading"><div><h2>Stock movement history</h2><p>Select a record to see what changed.</p></div></div>
        <TransactionTable entries={ledger.entries.filter(item => item.movements.length).reverse()} allEntries={ledger.entries} onOpen={entry => open('detail', entry)} />
      </section>
    </>}
    {page === 'products' && (ledger.products.length ? <div className="product-grid">{ledger.products.map(item => {
      const hpp = productCost(ledger, item);
      const margin = 100 * (Number(item.price) - Number(hpp)) / Number(item.price);
      return <article className="panel product-card" key={item.id}><span className="tile mint"><Coffee size={22} /></span><h2>{item.name}</h2>
        <p>{item.recipe.length} ingredients · {item.yield} servings per recipe</p>
        <dl><div><dt>Selling price</dt><dd>{money(item.price)}</dd></div><div><dt>Estimated cost per serving</dt><dd>{money(hpp)}</dd></div><div><dt>Estimated margin</dt><dd>{amount(margin)}%</dd></div></dl>
        <Button icon={ReceiptText} onClick={() => open('product', item)}>Edit recipe</Button>
      </article>;
    })}</div> : <section className="panel"><Empty icon={Coffee} title="No products yet">Create a recipe and add ingredients to calculate its cost.</Empty></section>)}
  </>;
}
