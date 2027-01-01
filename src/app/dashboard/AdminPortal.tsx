'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Menu,
  X,
  LayoutDashboard,
  UsersRound,
  MessageSquareText,
  ShoppingBag,
  Shirt,
  TicketPercent,
  LogOut,
  ArrowUpRight,
  ArrowRight,
  RefreshCw,
  Plus,
  Scissors,
  Truck,
  ChevronRight,
  ContactRound,
  Store,
} from 'lucide-react'
import { logout } from '@/app/actions/auth'
import { reclusterOrders } from '@/app/actions/runner'
import NotificationManager from '@/components/admin/NotificationManager'
import { type Studio, directory, stages, date, itemsText, today } from '@/lib/studio'
import { Avatar, Drawer, Photo, type Run } from './controls'
import { Customers, Profile, CardForm, setup } from './Customers'
import { Orders, Inbox } from './Work'
import { Catalogue, ItemEditor, Promos, PromoForm } from './Shop'

const sections = [
  ['Overview', LayoutDashboard],
  ['Customers', UsersRound],
  ['Enquiries', MessageSquareText],
  ['Orders', ShoppingBag],
  ['Catalogue', Shirt],
  ['Promotions', TicketPercent],
  ['Team', ContactRound],
] as const
type Section = (typeof sections)[number][0]
type Panel =
  | { kind: 'Customer profile' | 'Edit item'; id: string }
  | { kind: 'New customer' | 'New item' | 'New promotion' | 'Assign runners' }
export default function AdminPortal({
  data,
  name,
  userId,
}: {
  data: Studio
  name: string
  userId: string
}) {
  const router = useRouter()
  const [menu, expand] = useState(false)
  const [tab, set] = useState<Section>('Overview'),
    [filter, initial] = useState('all')
  const [panel, show] = useState<Panel | null>(null)
  const [error, warn] = useState(''),
    [message, say] = useState('')
  const [busy, start] = useTransition()
  const { list, people, sources } = useMemo(() => directory(data), [data])
  const staff = data.accounts.filter((x) => x.role !== 'customer')
  const unhandled = [
    ...data.leads
      .filter((l) => l.status === 'new')
      .map((l) => ({ ...l, key: 'Enquiry' + l.id, info: l.interested_in || 'Home visit' })),
    ...data.bulk
      .filter((b) => b.status === 'pending')
      .map((b) => ({ ...b, key: 'Bulk' + b.id, info: 'Bulk enquiry' })),
  ].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  const openOrders = data.orders.filter((o) => o.status !== 'delivered')
  const stats = [
    {
      title: 'New enquiries',
      count: unhandled.length,
      icon: MessageSquareText,
      tab: 'Enquiries',
      filter: 'new',
    },
    {
      title: 'Open orders',
      count: openOrders.length,
      icon: ShoppingBag,
      tab: 'Orders',
      filter: 'open',
    },
    {
      title: 'In stitching',
      count: openOrders.filter((o) => o.status === 'in_stitching').length,
      icon: Scissors,
      tab: 'Orders',
      filter: 'in_stitching',
    },
    { title: 'Customers', count: list.length, icon: UsersRound, tab: 'Customers', filter: 'all' },
  ] as const
  function navigate(to: Section, filter = 'all') {
    expand(false)
    set(to)
    initial(filter)
    warn('')
    say('')
    show(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function toggle(p: Panel | null) {
    show(p)
    warn('')
  }
  const close = () => toggle(null)
  const open = (id: string) => toggle({ kind: 'Customer profile', id })
  const profile = (key: string) => {
    const id = sources.get(key)
    if (id) open(id)
  }
  const customer = panel?.kind === 'Customer profile' ? people.get(panel.id) : undefined
  const run: Run = (work, message, done) => {
    if (busy) return
    warn('')
    say('')
    start(async () => {
      try {
        const res = await work()
        if (res.error) {
          warn(res.error)
          return
        }
        say(res.message || message)
        done?.(res.id)
      } catch {
        warn('Unable to confirm the change. Refresh before retrying.')
      }
    })
  }
  const button =
    tab === 'Catalogue'
      ? 'New item'
      : tab === 'Promotions'
        ? 'New promotion'
        : tab === 'Orders'
          ? 'Assign runners'
          : 'New customer'
  return (
    <div className="studio shell">
      <aside>
        <Link href="/" className="stamp">
          <Image
            src="/images/laado/light.svg"
            width={175}
            height={55}
            alt="Laado Fashion & Boutique"
          />
        </Link>
        <button
          className="menu-trigger"
          aria-controls="studio-nav"
          aria-expanded={menu}
          onClick={() => expand(!menu)}
        >
          {menu ? <X /> : <Menu />}Menu
        </button>
        <nav id="studio-nav" data-open={menu} aria-label="Studio navigation">
          {sections.map(([title, Icon]) => (
            <button
              key={title}
              aria-current={tab === title ? 'page' : undefined}
              onClick={() => navigate(title)}
            >
              <Icon />
              {title}
              {title === 'Enquiries' && unhandled.length > 0 && <b>{unhandled.length}</b>}
            </button>
          ))}
        </nav>
        <div className="owner">
          <Link href="/">
            <Store />
            View boutique <ArrowUpRight />
          </Link>
          <div className="identity">
            <Avatar name={name} />
            <span>
              {name}
              <small>Administrator</small>
            </span>
            <form action={logout}>
              <button aria-label="Sign out">
                <LogOut />
              </button>
            </form>
          </div>
        </div>
        <form className="mobile-exit" action={logout}>
          <button aria-label="Sign out">
            <LogOut />
          </button>
        </form>
      </aside>
      <main className="workspace">
        <div className="between pagehead">
          <div>
            <div className="eyebrow">
              Laado studio <span> / </span> {date(today())}
            </div>
            <h1>{tab === 'Overview' ? 'Studio overview' : tab}</h1>
          </div>
          <div className="inline">
            <NotificationManager userId={userId} />
            <button
              className="icon"
              aria-label="Refresh dashboard"
              disabled={busy}
              onClick={() =>
                start(() => {
                  router.refresh()
                  warn('')
                  say('')
                })
              }
            >
              <RefreshCw />
            </button>
            <button className="primary" onClick={() => toggle({ kind: button })} disabled={busy}>
              {tab === 'Orders' ? <Truck /> : <Plus />}
              {button}
            </button>
          </div>
        </div>
        {busy && (
          <div role="status" className="progress">
            Updating…
          </div>
        )}
        {error && !panel && (
          <p role="alert" className="warning">
            {error}
          </p>
        )}
        {message && !panel && (
          <div className="notice between" role="status">
            {message}
            <button className="link" onClick={() => say('')}>
              Dismiss
            </button>
          </div>
        )}
        <fieldset disabled={busy} className="flow" key={tab + filter}>
          {tab === 'Overview' && (
            <>
              <div className="stats">
                {stats.map(({ title, count, icon: Icon, tab, filter }) => (
                  <button className="panel" key={title} onClick={() => navigate(tab, filter)}>
                    <span>
                      <Icon />
                      {title}
                    </span>
                    <strong>{count}</strong>
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
              <div className="overview">
                <section className="panel">
                  <div className="between">
                    <h3>Enquiries to follow up</h3>
                    <button className="link" onClick={() => navigate('Enquiries', 'new')}>
                      View all <ArrowRight />
                    </button>
                  </div>
                  {unhandled.slice(0, 5).map((l) => (
                    <button className="record between" key={l.key} onClick={() => profile(l.key)}>
                      <span className="identity">
                        <Avatar name={l.name} />
                        <span>
                          <strong>{l.name}</strong>
                          <small>{l.info}</small>
                        </span>
                      </span>
                      <small>{date(l.created_at)}</small>
                      <ChevronRight />
                    </button>
                  ))}
                  {!unhandled.length && (
                    <p className="blank">All caught up. New enquiries will appear here.</p>
                  )}
                </section>
                <section className="panel">
                  <div className="between">
                    <h3>Workroom</h3>
                    <Scissors />
                  </div>
                  {Object.entries(stages)
                    .filter(([id]) => id !== 'delivered')
                    .map(([id, title]) => {
                      const count = openOrders.filter((o) => o.status === id).length
                      return (
                        <button key={id} className="stage" onClick={() => navigate('Orders', id)}>
                          <span>{title}</span>
                          <strong>{count}</strong>
                          <span>
                            <i
                              style={{
                                width: (count / Math.max(1, openOrders.length)) * 100 + '%',
                              }}
                            />
                          </span>
                        </button>
                      )
                    })}
                </section>
              </div>
              <section className="panel">
                <div className="between">
                  <h3>Recent orders</h3>
                  <button className="link" onClick={() => navigate('Orders')}>
                    All orders <ArrowRight />
                  </button>
                </div>
                {data.orders.slice(0, 4).map((o) => (
                  <button
                    className="record between"
                    key={o.id}
                    onClick={() => profile('Order' + o.id)}
                  >
                    <span className="identity">
                      <Photo item={data.catalog.find((g) => g.name === o.cart_items?.[0]?.name)} />
                      <span>
                        <strong>{o.customer_name || 'Guest'}</strong>
                        <small>{itemsText(o)}</small>
                      </span>
                    </span>
                    <span className="tag">
                      {stages[o.status as keyof typeof stages] || o.status}
                    </span>
                    <ChevronRight />
                  </button>
                ))}
                {!data.orders.length && <p className="blank">No orders yet.</p>}
              </section>
            </>
          )}
          {tab === 'Customers' && <Customers list={list} ready={data.ready} open={open} />}
          {tab === 'Enquiries' && (
            <Inbox data={data} run={run} profile={profile} initial={filter} />
          )}
          {tab === 'Orders' && <Orders data={data} run={run} profile={profile} initial={filter} />}
          {tab === 'Catalogue' && (
            <Catalogue
              catalog={data.catalog}
              edit={(id) => toggle({ kind: 'Edit item', id })}
              run={run}
            />
          )}
          {tab === 'Promotions' && <Promos promos={data.promos} run={run} />}
          {tab === 'Team' && (
            <section className="panel">
              {staff.map((a) => (
                <div key={a.id} className="record between">
                  <div className="identity">
                    <Avatar name={a.full_name} />
                    <span>
                      {a.full_name}
                      <small>{a.role}</small>
                    </span>
                  </div>
                  {a.phone}
                  <span className="tag">{a.active ? 'Active' : 'Inactive'}</span>
                </div>
              ))}
            </section>
          )}
        </fieldset>
      </main>
      {panel && (
        <Drawer
          key={panel.kind + ('id' in panel ? panel.id : '')}
          title={panel.kind}
          close={close}
          busy={busy}
          error={error}
        >
          {customer && (
            <Profile c={customer} list={list} run={run} ready={data.ready} open={open} />
          )}
          {panel.kind === 'New customer' &&
            (data.ready ? (
              <CardForm list={list} run={run} done={open} cancel={close} />
            ) : (
              <p className="notice">{setup}</p>
            ))}
          {(panel.kind === 'New item' || panel.kind === 'Edit item') && (
            <ItemEditor
              item={
                panel.kind === 'Edit item' ? data.catalog.find((g) => g.id === panel.id) : undefined
              }
              addons={data.addons}
              run={run}
              close={close}
            />
          )}
          {panel.kind === 'New promotion' && <PromoForm run={run} close={close} />}
          {panel.kind === 'Assign runners' && (
            <>
              <p>
                Group unassigned pickup, return and delivery visits by location and distribute them
                among active runners. Orders without coordinates need manual assignment.
              </p>
              <button
                className="primary"
                onClick={() => run(reclusterOrders, 'Assignments updated', close)}
              >
                Assign by location
              </button>
            </>
          )}
        </Drawer>
      )}
    </div>
  )
}
