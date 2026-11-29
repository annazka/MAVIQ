import { useCopy, useLocale } from './i18n.js';
import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, FileImage, Plus, ScanLine, Trash2, X } from 'lucide-react';
import { expenseCategories, jakartaDay, productCost, transactionLabel, types, units } from '../lib/ledger.js';
import { Button, useFormats } from './ui.jsx';

const titles = {
  sale: 'Record sale', purchase: 'Record purchase', ingredient: 'Add ingredient',
  product: 'Save product and recipe', expense: 'Record expense', adjustment: 'Adjust stock', reversal: 'Reverse transaction'
};

export function Field({ label, children, wide = false, hint }) {
  const id = useId();
  const hintId = hint ? id + '-hint' : undefined;
  return <div className={'form-field ' + (wide ? 'wide' : '')}>
    <label htmlFor={id}>{label}</label>
    {cloneElement(children, { id, 'aria-describedby': hintId })}
    {hint && <small id={hintId}>{hint}</small>}
  </div>;
}

const numeric = { type: 'number', min: '0', step: '0.000001', required: true };
const textInput = { required: true, maxLength: 160 };
const recipeLine = item => ({ key: crypto.randomUUID(), ingredientId: item?.ingredientId || '', quantity: item?.quantity || '' });
const purchaseLine = item => ({ key: crypto.randomUUID(), ingredientId: '', packs: item?.packs ?? '1', size: '1', price: item?.price ?? '', discount: item?.discount ?? '0', description: item?.description || '' });
const receiptLimit = 10 * 1024 * 1024;

function IngredientOptions({ ingredients }) {
  const t = useCopy();
  return <><option value="">{t('Select an ingredient')}</option>{ingredients.map(item => <option key={item.id} value={item.id}>{item.name} ({item.unit})</option>)}</>;
}

function LineEditor({ kind, lines, setLines, ingredients }) {
  const t = useCopy();
  const purchase = kind === 'purchase';
  const update = (key, name, value) => setLines(current => current.map(line => line.key === key ? { ...line, [name]: value } : line));
  return <div className="line-editor wide">
    <div className="line-header"><strong>{purchase ? t('Purchase items') : t('Recipe ingredients')}</strong>
      <Button icon={Plus} onClick={() => setLines([...lines, purchase ? purchaseLine() : recipeLine()])} disabled={lines.length >= 40}>{t('Add row')}</Button></div>
    {lines.map((line, index) => <fieldset key={line.key} className="line-fields">
      <legend>{line.description || t('Ingredient ') + (index + 1)}</legend>
      <Field label={t('Ingredient')} wide><select required value={line.ingredientId} onChange={event => update(line.key, 'ingredientId', event.target.value)}><IngredientOptions ingredients={ingredients} /></select></Field>
      {purchase ? <>
        <Field label={t('Number of packs')}><input {...numeric} min="0.000001" value={line.packs} onChange={event => update(line.key, 'packs', event.target.value)} /></Field>
        <Field label={t('Quantity per pack (') + (ingredients.find(item => item.id === line.ingredientId)?.unit || t('base unit')) + ')'}><input {...numeric} min="0.000001" value={line.size} onChange={event => update(line.key, 'size', event.target.value)} /></Field>
        <Field label={t('Price per pack (Rp)')}><input {...numeric} value={line.price} onChange={event => update(line.key, 'price', event.target.value)} /></Field>
        <Field label={t('Line discount (Rp)')}><input {...numeric} value={line.discount} onChange={event => update(line.key, 'discount', event.target.value)} /></Field>
      </> : <Field label={t('Quantity in base units')}><input {...numeric} min="0.000001" value={line.quantity} onChange={event => update(line.key, 'quantity', event.target.value)} /></Field>}
      <Button icon={Trash2} className="remove-line" aria-label={t('Remove row ') + (index + 1)} disabled={lines.length === 1} onClick={() => setLines(lines.filter(item => item.key !== line.key))}>{t('Remove')}</Button>
    </fieldset>)}
  </div>;
}

export default function Modal({ modal, ledger, close, open, commit, notify, receiptTools }) {
  const t = useCopy();
  const locale = useLocale();
  const { amount, clock, dateLabel, money } = useFormats();
  const { kind, data } = modal;
  const dialog = useRef(null);
  const fieldsRef = useRef(null);
  const id = useRef(crypto.randomUUID());
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [lines, setLines] = useState(() => kind === 'product' ? data?.recipe?.map(recipeLine) || [recipeLine()] : [purchaseLine()]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [count, setCount] = useState('1');
  const [receipt, setReceipt] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [attached, setAttached] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [result, setResult] = useState(null);
  const [delta, setDelta] = useState('');
  const [lineage, setLineage] = useState(false);
  const pendingReceipt = useRef(null);
  const retained = useRef(false);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => {
      if (pendingReceipt.current && !retained.current) void receiptTools.discard(pendingReceipt.current);
      node.close();
    };
  }, []);
  const product = ledger.products.find(item => item.id === selectedProduct);
  const detail = kind === 'detail';
  const cannotSell = kind === 'sale' && ledger.products.length === 0;
  const missingIngredients = ['purchase', 'product', 'adjustment'].includes(kind) && ledger.ingredients.length === 0;
  const assignScan = output => {
    const form = fieldsRef.current;
    if (output.supplier) form.supplier.value = output.supplier;
    if (/^\d{4}-\d{2}-\d{2}$/.test(output.date)) form.receiptDate.value = output.date;
    if (output.total !== '') form.total.value = output.total;
    form.fees.value = output.fees;
    if (output.lines.length) {
      setLines(output.lines.map(item => {
        const line = purchaseLine(item);
        const description = item.description.toLowerCase();
        const matches = ledger.ingredients.filter(ingredient => description.includes(ingredient.name.toLowerCase()));
        return matches.length === 1 ? { ...line, ingredientId: matches[0].id } : line;
      }));
    }
  };
  const scan = async picked => {
    if (!picked || scanning) return;
    setPhotoError('');
    setScanning(true);
    try {
      if (!['image/png', 'image/jpeg'].includes(picked.type) || picked.size > receiptLimit) throw new Error(t('Choose a JPEG or PNG image up to 10 MB.'));
      if (pendingReceipt.current) {
        await receiptTools.discard(pendingReceipt.current);
        pendingReceipt.current = null;
      }
      setResult(null);
      const uploaded = await receiptTools.upload(picked);
      pendingReceipt.current = uploaded.path;
      setReceipt(uploaded);
      setAttached(picked.name);
      const output = await receiptTools.scan(uploaded.path);
      assignScan(output);
      setResult(t('Review the scanned details, then select ingredients and enter pack sizes before saving.'));
    } catch (scanError) {
      setPhotoError(scanError.message || t('We could not read the receipt. Try again or enter the details manually.'));
    } finally { setScanning(false); }
  };
  const submit = async event => {
    event.preventDefault();
    if (pending || scanning) return;
    setPending(true);
    setError('');
    try {
      const values = Object.fromEntries(new FormData(event.currentTarget));
      const fields = { ...values };
      if (kind === 'product') {
        fields.productId = data?.id;
        fields.recipe = lines.map(({ ingredientId, quantity }) => ({ ingredientId, quantity }));
      }
      if (kind === 'purchase') {
        fields.items = lines.map(({ ingredientId, packs, size, price, discount }) => ({ ingredientId, packs, size, price, discount }));
        fields.receiptPath = receipt?.path;
        fields.acceptDuplicate = lineage;
      }
      if (kind === 'reversal') {
        fields.entryId = data.id;
        fields.returnStock = values.returnStock === 'on';
      }
      await commit({ id: id.current, kind, fields });
      retained.current = true;
      notify(t('Changes saved.'));
      close();
    } catch (submitError) { setError(submitError.message); }
    finally { setPending(false); }
  };
  return <dialog className="dialog" ref={dialog} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); if (!pending && !scanning) close(); }} onClick={event => { if (event.target === dialog.current && !pending && !scanning) close(); }}>
    <div className="dialog-content">
      <div className="dialog-header"><h2 id="dialog-title">{detail ? transactionLabel(data, ledger.entries, locale) : t(titles[kind])}</h2><Button className="icon-only" icon={X} aria-label={t('Close dialog')} disabled={pending || scanning} onClick={close} /></div>
      {detail ? <>
        <dl className="details">
          <div><dt>{t('Type')}</dt><dd>{t(types[data.type] || 'Opening stock')}</dd></div>
          <div><dt>{t('Recorded at')}</dt><dd>{dateLabel(jakartaDay(new Date(data.at)))} · {clock(data.at)}</dd></div>
          <div><dt>{t('Cash movement')}</dt><dd>{money(data.cash)}</dd></div>
          {data.type === 'sale' && <><div><dt>{t('Quantity')}</dt><dd>{data.count}{t(' servings')}</dd></div><div><dt>{t('Estimated cost of goods sold at time of sale')}</dt><dd>{money(data.cogs)}</dd></div></>}
          {data.expenseDate && <div><dt>{t('Expense date')}</dt><dd>{data.expenseDate}</dd></div>}
          {data.receiptDate && <div><dt>{t('Receipt date')}</dt><dd>{data.receiptDate}</dd></div>}
          {data.note && <div><dt>{t('Note')}</dt><dd>{data.note}</dd></div>}
          <div><dt>Status</dt><dd>{data.cancelled ? t('Reversed') : t('Recorded')}</dd></div>
          {data.waste && Number(data.waste) > 0 && <div><dt>{t('Cost of ingredients used')}</dt><dd>{money(data.waste)}</dd></div>}
        </dl>
        {data.movements.length > 0 && <div className="movement-detail"><h3>{t('Stock movements')}</h3>{data.movements.map((item, index) => {
          const ingredient = ledger.ingredients.find(row => row.id === item.ingredientId);
          return <p key={item.ingredientId + index}>{ingredient?.name}<strong>{Number(item.quantity) > 0 ? '+' : ''}{amount(item.quantity)} {ingredient?.unit}</strong></p>;
        })}</div>}
        {data.receiptPath && <Button icon={FileImage} onClick={async () => {
          try {
            const link = await receiptTools.view(data.receiptPath);
            window.open(link, '_blank', 'noopener,noreferrer');
          } catch (receiptError) { notify(receiptError.message, true); }
        }}>{t('View receipt')}</Button>}
        <div className="dialog-footer"><Button onClick={close}>{t('Close')}</Button>
          {!data.cancelled && ['purchase', 'sale', 'expense'].includes(data.type) && <Button variant="danger" onClick={() => open('reversal', data)}>{t('Reverse transaction')}</Button>}</div>
      </> : <>
        {cannotSell || missingIngredients ? <div className="dialog-empty"><p>{cannotSell ? t('Add a product and recipe before recording a sale.') : t('Add an ingredient before continuing.')}</p>
          <Button variant="primary" onClick={() => open(ledger.ingredients.length ? 'product' : 'ingredient')}>{ledger.ingredients.length ? t('Add product') : t('Add ingredient')}</Button></div> : <form ref={fieldsRef} onSubmit={submit}>
          <div className="form-grid">
            {kind === 'sale' && <>
              <Field label={t('Product')} wide><select name="productId" value={selectedProduct} required onChange={event => setSelectedProduct(event.target.value)}><option value="">{t('Select a product')}</option>{ledger.products.map(item => <option key={item.id} value={item.id}>{item.name} · {money(item.price)}</option>)}</select></Field>
              <Field label={t('Servings')}><input name="count" type="number" min="1" step="1" required value={count} onChange={event => setCount(event.target.value)} /></Field>
              {product && <div className="form-summary wide"><span>{t('Sales total')}<strong>{money(Number(product.price) * Number(count))}</strong></span><span>{t('Estimated cost of goods sold')}<strong>{money(productCost(ledger, product).mul(count || 0))}</strong></span></div>}
            </>}
            {kind === 'ingredient' && <>
              <Field label={t('Ingredient name')} wide><input name="name" placeholder={t('e.g. Whole milk')} {...textInput} /></Field>
              <Field label={t('Base unit')}><select name="unit">{units.map(unit => <option key={unit}>{unit}</option>)}</select></Field>
              <Field label={t('Minimum stock')}><input name="minimum" defaultValue="0" {...numeric} /></Field>
              <Field label={t('Opening stock quantity')}><input name="initial" defaultValue="0" {...numeric} /></Field>
              <Field label={t('Cost per base unit (Rp)')}><input name="cost" defaultValue="0" {...numeric} /></Field>
            </>}
            {kind === 'product' && <>
              <Field label={t('Product name')} wide><input name="name" defaultValue={data?.name} {...textInput} /></Field>
              <Field label={t('Selling price per serving (Rp)')}><input name="price" defaultValue={data?.price} {...numeric} min="1" step="1" /></Field>
              <Field label={t('Servings per recipe')}><input name="yield" defaultValue={data?.yield || '1'} {...numeric} min="1" step="1" /></Field>
              <Field label={t('Production cost per serving (Rp)')} wide hint={t('Enter 0 if you aren’t including labor or overhead yet.')}><input name="production" defaultValue={data?.production || '0'} {...numeric} /></Field>
              <LineEditor kind={kind} lines={lines} setLines={setLines} ingredients={ledger.ingredients} />
            </>}
            {kind === 'purchase' && <>
              <div className="upload wide">
                <label className="upload-control"><ScanLine size={21} /><span><strong>{scanning ? t('Reading receipt…') : attached || t('Choose a receipt photo')}</strong><small>{t('JPEG or PNG, up to 10 MB')}</small></span>
                  <input autoFocus={Boolean(data?.scan)} type="file" accept="image/jpeg,image/png" disabled={scanning || pending} onChange={event => {
                    const file = event.target.files?.[0]; event.target.value = ''; void scan(file);
                  }} />
                </label>
                {photoError && <p className="form-warning"><AlertCircle size={16} />{t(photoError)}</p>}
                {result && <p className="form-warning"><AlertCircle size={16} />{result}</p>}
              </div>
              <Field label={t('Store or supplier')}><input name="supplier" {...textInput} /></Field>
              <Field label={t('Receipt date')}><input type="date" name="receiptDate" defaultValue={jakartaDay()} required /></Field>
              <LineEditor kind={kind} lines={lines} setLines={setLines} ingredients={ledger.ingredients} />
              <Field label={t('Additional fees (Rp)')}><input name="fees" defaultValue="0" {...numeric} /></Field>
              <Field label={t('Rounding adjustment (Rp)')}><input name="rounding" defaultValue="0" {...numeric} min="-1000000" /></Field>
              <Field label={t('Total paid (Rp)')} wide><input name="total" {...numeric} /></Field>
              {receipt && <label className="checkbox wide"><input type="checkbox" checked={lineage} onChange={event => setLineage(event.target.checked)} />{t('This receipt belongs to a separate purchase.')}</label>}
            </>}
            {kind === 'expense' && <>
              <Field label={t('Category')}><select name="category">{Array.from(expenseCategories, ([value, label]) => <option key={value} value={value}>{locale === 'id' ? value : label}</option>)}</select></Field>
              <Field label={t('Amount (Rp)')}><input name="amount" {...numeric} min="1" step="1" /></Field>
              <Field label={t('Expense date')} wide><input type="date" name="expenseDate" defaultValue={jakartaDay()} required /></Field>
              <Field label={t('Description')} wide><textarea name="note" rows="3" {...textInput} /></Field>
            </>}
            {kind === 'adjustment' && <>
              <Field label={t('Ingredient')} wide><select name="ingredientId" defaultValue={data?.ingredientId || ''} required><IngredientOptions ingredients={ledger.ingredients} /></select></Field>
              <Field label={t('Change in base units')} hint={t('Use a negative number to reduce stock.')}><input name="delta" type="number" step=".000001" value={delta} onChange={event => setDelta(event.target.value)} required /></Field>
              {Number(delta) > 0 && <Field label={t('Unit cost (Rp)')}><input name="cost" {...numeric} /></Field>}
              <Field label={t('Reason')} wide><textarea name="note" rows="3" {...textInput} /></Field>
            </>}
            {kind === 'reversal' && <>
              <p className="wide reversal-copy">{t('MAVIQ will create a reversal for ')}{transactionLabel(data, ledger.entries, locale)}{t('. Both transactions will appear in the history.')}</p>
              <Field label={t('Reason for reversal')} wide><textarea name="note" rows="3" {...textInput} /></Field>
              {data.type === 'sale' && <label className="checkbox wide"><input type="checkbox" name="returnStock" />{t('Return the ingredients to inventory')}</label>}
            </>}
          </div>
          {error && <p className="form-error" role="alert"><AlertCircle size={16} />{t(error)}</p>}
          <div className="dialog-footer"><Button onClick={close} disabled={pending || scanning}>{t('Back')}</Button>
            <Button type="submit" variant={kind === 'reversal' ? 'danger' : 'primary'} disabled={pending || scanning}>{pending ? t('Saving…') : kind === 'reversal' ? t('Confirm reversal') : t('Save')}</Button></div>
        </form>}
      </>}
    </div>
  </dialog>;
}
