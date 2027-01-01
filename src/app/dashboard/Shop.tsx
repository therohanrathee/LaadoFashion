'use client'
import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, ImageUp } from 'lucide-react'
import { type Studio, type Garment, discounts, date } from '@/lib/studio'
import { group, label, groups, price, servicePath } from '@/lib/garments'
import { Filter, matches, Photo, PageList, type Run } from './controls'
import { saveItem, removeExtra, addExtra, toggleActive, createPromo } from '@/app/actions/admin'

export function Catalogue({
  catalog,
  edit,
  run,
}: {
  catalog: Garment[]
  edit: (id: string) => void
  run: Run
}) {
  const [q, search] = useState(''),
    [filter, set] = useState('Garments')
  const items = catalog.filter(
    (g) =>
      matches(q, g.name, label(g.name)) &&
      (filter === 'All items' ||
        (filter === 'Garments' && g.category === 'Women' && !/jutti/i.test(g.name)) ||
        (filter === 'Hidden' && !g.is_active) ||
        (g.category === 'Jutti' || /jutti/i.test(g.name) ? 'Jutti' : group(g.name)) === filter),
  )
  return (
    <>
      <Filter value={q} set={search} placeholder="Search catalogue">
        <select
          aria-label="Catalogue category"
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          {['Garments', 'All items', ...groups, 'Jutti', 'Hidden'].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </Filter>
      <PageList
        items={items}
        grid
        render={(g) => (
          <article key={g.id} className="panel sku">
            <button className="product" aria-label={'Edit ' + g.name} onClick={() => edit(g.id)}>
              <Photo item={g} />
              <strong>{label(g.name)}</strong>
              <span>
                {price(g.base_price)}{' '}
                {g.original_price && g.original_price > g.base_price ? (
                  <s>{price(g.original_price)}</s>
                ) : null}
              </span>
            </button>
            <div className="between">
              <button className="link" onClick={() => edit(g.id)}>
                <Pencil />
                Edit
              </button>
              <button
                className="switch"
                aria-pressed={g.is_active}
                aria-label={'Active ' + g.name}
                onClick={() =>
                  run(
                    () => toggleActive('catalog_items', g.id, g.is_active),
                    g.is_active ? 'Item hidden' : 'Item active',
                  )
                }
              >
                {g.is_active ? 'Active' : 'Hidden'}
              </button>
            </div>
          </article>
        )}
      />
    </>
  )
}
export function ItemEditor({
  item,
  addons,
  run,
  close,
}: {
  item?: Garment
  addons: Studio['addons']
  run: Run
  close: () => void
}) {
  const [name, setName] = useState(item?.name || '')
  const published = item?.is_active ? servicePath(item.name) : null
  const [preview, setPreview] = useState(''),
    [confirm, setConfirm] = useState('')
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )
  return (
    <>
      <form
        className="flow"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          run(() => saveItem(item?.id || '', form), 'Catalogue saved', close)
        }}
      >
        <div className="upload">
          <Photo item={item} preview={preview} />
          <label>
            <ImageUp /> Choose photo
            <input
              type="file"
              name="imageFile"
              accept="image/jpeg,image/webp,image/png,image/avif"
              required={!item}
              onChange={(e) => {
                const file = e.target.files?.[0]
                setPreview(file ? URL.createObjectURL(file) : '')
              }}
            />
            <small>Portrait · JPG, PNG, AVIF or WebP · 4 MB max</small>
          </label>
        </div>
        <label>
          Item name
          <input
            name="name"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {published &&
          (servicePath(name.trim()) !== published ? (
            <p className="notice" role="alert">
              Renaming this item will unlink its current service page. Keep the current name to
              retain its search listing.
            </p>
          ) : (
            <a className="link" href={published} target="_blank" rel="noopener noreferrer">
              View service page ↗
            </a>
          ))}
        <label>
          Category
          <select name="category" defaultValue={item?.category || 'Women'}>
            <option>Women</option>
            <option>Jutti</option>
          </select>
        </label>
        <div className="pair">
          <label>
            Starting price (₹)
            <input
              name="base_price"
              type="number"
              min="1"
              step=".01"
              required
              defaultValue={item?.base_price}
            />
          </label>
          <label>
            Original price (₹)
            <input
              type="number"
              step=".01"
              min="0"
              name="original_price"
              defaultValue={item?.original_price || ''}
            />
          </label>
        </div>
        <label>
          <input type="checkbox" name="is_active" defaultChecked={item?.is_active ?? true} /> Active
        </label>
        <p className="muted">
          Only active women’s garments appear on the stitching pages. Juttis are excluded.
        </p>
        <button className="primary">Save item</button>
      </form>
      {item && (
        <section className="flow extras-box">
          <h4>Add-ons</h4>
          {addons
            .filter((a) => a.catalog_item_id === item.id)
            .map((a) => (
              <div className="between" key={a.id}>
                <span>
                  {a.name} · {price(a.price)}
                </span>
                {confirm === a.id ? (
                  <div className="inline">
                    <button
                      className="link"
                      onClick={() => run(() => removeExtra(a.id), 'Add-on removed')}
                    >
                      Confirm removal
                    </button>
                    <button className="secondary" onClick={() => setConfirm('')}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    className="icon"
                    aria-label={'Remove ' + a.name}
                    onClick={() => setConfirm(a.id)}
                  >
                    <Trash2 />
                  </button>
                )}
              </div>
            ))}
          <form
            className="inline"
            onSubmit={(e) => {
              e.preventDefault()
              const el = e.currentTarget
              const form = new FormData(el)
              run(
                () => addExtra(item.id, form),
                'Add-on saved',
                () => el.reset(),
              )
            }}
          >
            <label>
              Add-on
              <input required name="extra" maxLength={100} />
            </label>
            <label>
              Price (₹)
              <input type="number" name="price" min="0" step=".01" required />
            </label>
            <button className="secondary">
              <Plus />
              Add
            </button>
          </form>
        </section>
      )}
    </>
  )
}
export function Promos({ promos, run }: { promos: Studio['promos']; run: Run }) {
  return (
    <PageList
      items={promos}
      empty="No promotions yet."
      render={(p) => (
        <div className="record between" key={p.id}>
          <span>
            <strong>{p.code}</strong>
            <small>
              {discounts[p.discount_type]}{' '}
              {p.discount_type === 'percentage'
                ? p.discount_value + '%'
                : p.discount_type === 'fixed_amount'
                  ? price(p.discount_value)
                  : ''}{' '}
              · Minimum {price(p.min_cart_value || 0)}
            </small>
          </span>
          <span>
            {p.starts_at ? date(p.starts_at) : 'Any date'} –{' '}
            {p.expires_at ? date(p.expires_at) : 'No expiry'}
            <small>
              {p.usage_limit || 'Unlimited'} uses {p.one_time_per_user ? '· Once per customer' : ''}
            </small>
          </span>
          <button
            className="switch"
            aria-pressed={p.is_active}
            onClick={() =>
              run(() => toggleActive('promo_codes', p.id, p.is_active), 'Promotion updated')
            }
          >
            {p.is_active ? 'Active' : 'Off'}
          </button>
        </div>
      )}
    />
  )
}
export function PromoForm({ run, close }: { run: Run; close: () => void }) {
  const [type, set] = useState('fixed_amount')
  return (
    <form
      className="flow"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        run(() => createPromo(f), 'Promotion saved', close)
      }}
    >
      <label>
        Code
        <input required name="code" minLength={2} maxLength={40} />
      </label>
      <label>
        Discount
        <select name="discount_type" value={type} onChange={(e) => set(e.target.value)}>
          {Object.entries(discounts).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {!type.startsWith('free') && (
        <label>
          Value ({type === 'percentage' ? '%' : '₹'})
          <input
            required
            type="number"
            name="discount_value"
            min=".01"
            step=".01"
            max={type === 'percentage' ? 100 : undefined}
          />
        </label>
      )}
      <div className="pair">
        <label>
          Minimum order (₹)
          <input name="min_cart_value" type="number" min={0} />
        </label>
        <label>
          Usage limit
          <input type="number" name="usage_limit" min={1} />
        </label>
        <label>
          Start date
          <input type="date" name="starts_at" />
        </label>
        <label>
          End date
          <input type="date" name="expires_at" />
        </label>
      </div>
      <label>
        <input type="checkbox" name="one_time_per_user" /> Once per customer
      </label>
      <button className="primary">Create promotion</button>
    </form>
  )
}
