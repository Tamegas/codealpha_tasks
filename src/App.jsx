import {useState, useEffect, useRef} from 'react'
import bag from './assets/bag.jpg'
import shoe from './assets/shoe.jpg'
import coat from './assets/coat.jpg'
import knit from './assets/knit.jpg'
import hero from './assets/hero.jpg'

const IMG = {bag, shoe, coat, knit}
const P = [
  {id: 1, n: 'Everyday shoulder bag', p: 128, t: 'bag', tag: 'Best seller', r: '4.9'},
  {id: 2, n: 'Cloudline runner', p: 145, t: 'shoe', tag: 'Almost gone', r: '4.8'},
  {id: 3, n: 'The Sunday trench', p: 280, t: 'coat', tag: 'New color', r: '5.0'},
  {id: 4, n: 'Soft-form knit', p: 98, t: 'knit', tag: 'Just in', r: '4.9'},
  {id: 5, n: 'The sculpted tote', p: 168, t: 'bag'},
  {id: 6, n: 'City pace sneaker', p: 152, t: 'shoe'},
  {id: 7, n: 'The relaxed layer', p: 118, t: 'knit'},
]
const CATS = [['New season', 'bag'], ['Everyday essentials', 'shoe'], ['Outerwear', 'coat'], ['Soft layers', 'knit']]
const Img = ({t}) => <img src={IMG[t]} alt="" loading="lazy" />

function Reveal({id, className = '', children}) {
  const r = useRef()
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('in'); o.disconnect() }
    }, {threshold: 0.08})
    o.observe(r.current)
    return () => o.disconnect()
  }, [])
  return <section id={id} ref={r} className={`rv ${className}`}>{children}</section>
}

const Head = ({eye, title, link, href}) => (
  <div className="head">
    <div><p className="eyebrow">{eye}</p><h2>{title}</h2></div>
    <a className="more" href={href}>{link} ↗</a>
  </div>
)

function AddBtn({onAdd}) {
  const [done, setDone] = useState(false)
  return (
    <button className={`btn p ${done ? 'done' : ''}`} onClick={() => { onAdd(); setDone(true); setTimeout(() => setDone(false), 1100) }}>
      {done ? 'Added ✓' : 'Add to bag +'}
    </button>
  )
}

function Heart() {
  const [on, setOn] = useState(false)
  return (
    <button className={`heart ${on ? 'on' : ''}`} aria-label="Save" onClick={() => setOn(!on)}>
      <svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" /></svg>
    </button>
  )
}

function Countdown() {
  const [end] = useState(() => Date.now() + ((2 * 24 + 18) * 60 + 42) * 60000 + 16000)
  const [, tick] = useState(0)
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i) }, [])
  let s = Math.max(0, Math.floor((end - Date.now()) / 1000))
  return (
    <div className="cd">
      {[[86400, 'Days'], [3600, 'Hrs'], [60, 'Min'], [1, 'Sec']].map(([u, l]) => {
        const n = Math.floor(s / u); s %= u
        return <div key={l}>{String(n).padStart(2, '0')}<small>{l}</small></div>
      })}
    </div>
  )
}

function CartDrawer({open, cart, onClose, change, toast}) {
  const n = cart.reduce((a, b) => a + b.q * b.p, 0)
  return (
    <>
      <div className={`ov ${open ? 'o' : ''}`} onClick={onClose} />
      <aside className={`dr ${open ? 'o' : ''}`} aria-label="Your bag">
        <div className="dh">Your bag <button className="ic" onClick={onClose} aria-label="Close bag">✕</button></div>
        <div className="items">
          {cart.length ? cart.map(i => (
            <div className="it" key={i.id}>
              <div className="th"><Img t={i.t} /></div>
              <div className="n">{i.n}<small>${i.p}</small></div>
              <div className="q">
                <button onClick={() => change(i.id, -1)} aria-label="Less">−</button>{i.q}
                <button onClick={() => change(i.id, 1)} aria-label="More">+</button>
              </div>
            </div>
          )) : <p className="empty">Your bag is empty.<br />Add something you love.</p>}
        </div>
        <div>
          <div className="bp"><i style={{width: Math.min(100, n / 1.5) + '%'}} /></div>
          <div style={{fontSize: 12, color: 'var(--muted)'}}>
            {n >= 150 ? 'You’ve unlocked free shipping' : `You’re $${150 - n} away from free shipping`}
          </div>
          <div className="tot"><span>Subtotal</span><span>${n}</span></div>
          <button className="btn p" style={{width: '100%'}} onClick={() => toast(cart.length ? 'Checkout is a demo here' : 'Add something to your bag first')}>Checkout</button>
        </div>
      </aside>
    </>
  )
}

export default function App() {
  const [cart, setCart] = useState([])
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const [theme, setTheme] = useState()
  const [scrolled, setScrolled] = useState(false)
  const [pop, setPop] = useState(0)
  const [email, setEmail] = useState('')
  const timer = useRef()
  const count = cart.reduce((a, b) => a + b.q, 0)

  const toast = m => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 1800) }
  const add = p => {
    setCart(c => c.find(x => x.id === p.id) ? c.map(x => x.id === p.id ? {...x, q: x.q + 1} : x) : [...c, {...p, q: 1}])
    setPop(x => x + 1); toast(p.n + ' added to your bag')
  }
  const change = (id, d) => setCart(c => c.map(x => x.id === id ? {...x, q: x.q + d} : x).filter(x => x.q > 0))
  const toggleTheme = () => {
    const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches
    setTheme(dark ? 'light' : 'dark')
  }

  useEffect(() => { if (theme) document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => {
    const sc = () => setScrolled(scrollY > 10)
    const esc = e => e.key === 'Escape' && setOpen(false)
    const rip = e => {
      const b = e.target.closest('.btn'); if (!b) return
      const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span')
      s.className = 'rip'
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`
      b.appendChild(s); setTimeout(() => s.remove(), 520)
    }
    addEventListener('scroll', sc, {passive: true}); addEventListener('keydown', esc); addEventListener('pointerdown', rip)
    return () => { removeEventListener('scroll', sc); removeEventListener('keydown', esc); removeEventListener('pointerdown', rip) }
  }, [])

  return (
    <>
      <div className="bar">Complimentary shipping on orders over $150</div>
      <header className={scrolled ? 's' : ''}>
        <div className="wrap"><nav>
          <a className="logo" href="#top">Tamegas</a>
          <div className="l"><a href="#start">New in</a><a href="#fav">Clothing</a><a href="#new">Accessories</a><a href="#love">Our story</a></div>
          <div className="search">Search</div>
          <button className="ic" onClick={toggleTheme} aria-label="Toggle dark mode">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          </button>
          <button className="ic" onClick={() => setOpen(true)} aria-label="Open bag">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 7h12l1 13H5zM9 7a3 3 0 0 1 6 0" /></svg>
            Bag <span key={pop} className={`dot ${pop ? 'pop' : ''}`}>{count}</span>
          </button>
        </nav></div>
      </header>

      <main id="top" className="wrap">
        <section className="hero">
          <div>
            <p className="eyebrow">Spring / Summer 2025</p>
            <h1>Quiet pieces. Strong presence.</h1>
            <p className="s">The kind of pieces that feel like you, only a little more you. Thoughtful layers, made to move with your day.</p>
            <div className="row"><a className="btn p" href="#fav">Shop the new edit <span>→</span></a><a className="btn g" href="#start">Explore the collection</a></div>
            <div className="rate"><b>★★★★★</b><span>4.9 / 5 from 2,400+ reviews</span></div>
          </div>
          <div className="stage"><img src={hero} alt="Model in a black top and cream wide-leg trousers" /></div>
        </section>

        <Reveal id="start" className="sec">
          <Head eye="Find your feel" title="A good place to start" link="Shop all categories" href="#fav" />
          <div className="grid g4">{CATS.map(([l, t]) => <a key={l} className="tile" href="#fav"><Img t={t} /><span className="lab">{l}</span></a>)}</div>
        </Reveal>

        <Reveal id="fav" className="sec">
          <Head eye="The edit" title="Considered favorites" link="View all pieces" href="#new" />
          <div className="grid g4">{P.slice(0, 4).map(x => (
            <div key={x.id}>
              <div className="tile"><span className="tag">{x.tag}</span><Heart /><Img t={x.t} /></div>
              <div className="pi"><span>{x.n}</span><span>${x.p}</span></div>
              <div className="pm">★ {x.r}</div>
              <div className="pa"><span>Quick add</span><AddBtn onAdd={() => add(x)} /></div>
            </div>
          ))}</div>
        </Reveal>

        <Reveal className="sec">
          <div className="promo">
            <div>
              <p className="eyebrow" style={{color: '#b9a8ff'}}>A little something extra</p>
              <h2>Your next favorite, 10% closer.</h2>
              <p>Take 10% off your first order. A good excuse to find the one.</p>
              <button className="code btn" onClick={() => { navigator.clipboard?.writeText('FIRST10'); toast('Code FIRST10 copied') }}>Use code: FIRST10</button>
            </div>
            <Countdown />
          </div>
        </Reveal>

        <Reveal id="new" className="sec">
          <Head eye="Freshly landed" title="New arrivals, no rush" link="See what’s new" href="#fav" />
          <div className="grid g3">{P.slice(4).map(x => (
            <div key={x.id}>
              <div className="tile" style={{aspectRatio: '1.25/1'}}><Img t={x.t} /></div>
              <div className="pi"><span>{x.n}</span><span>${x.p}</span></div>
              <div className="pm">New in · Ships in 1–2 days</div>
              <div className="pa"><span /><AddBtn onAdd={() => add(x)} /></div>
            </div>
          ))}</div>
        </Reveal>

        <Reveal id="love" className="sec">
          <p className="eyebrow">Kind words, well worn</p>
          <h2 style={{marginBottom: 26}}>Good things travel.</h2>
          <div className="grid g3">
            {[['Maya R.', 'The fit is thoughtful, the fabric feels incredible. I reach for it without thinking.'],
              ['Jordan L.', 'Finally found pieces that feel polished and still completely like me.'],
              ['Elise T.', 'Quietly beautiful, beautifully made. The trench is a keeper.']].map(([who, q]) => (
              <div className="card" key={who}><b>★★★★★</b><p>“{q}”</p><small>{who} · Verified customer</small></div>
            ))}
          </div>
          <div className="press"><span>THE GOOD TRADE</span><span>VOGUE EDIT</span><span>MADE WELL</span><span>SLOW FORM</span></div>
        </Reveal>

        <Reveal>
          <div className="news">
            <div><p className="eyebrow">A note from us</p><h2>Good things, occasionally.</h2><p>New drops, thoughtful edits, and first dibs. Never noise.</p></div>
            <div className="form">
              <input type="email" placeholder="Your email address" aria-label="Email address" value={email} onChange={e => setEmail(e.target.value)} />
              <button className="btn p" onClick={() => toast(/\S+@\S+\.\S+/.test(email) ? 'You’re on the list. Welcome.' : 'Enter a valid email address')}>Join us</button>
            </div>
          </div>
        </Reveal>
      </main>

      <footer><div className="wrap">
        <div className="fg">
          <div><b style={{fontSize: 17}}>Tamegas</b><p>Personal style, made personal. Better pieces for your everyday.</p></div>
          {[['Shop', ['New arrivals', 'Clothing', 'Accessories', 'Gift cards']], ['Help', ['Shipping & returns', 'Size guide', 'Contact us', 'FAQs']], ['About', ['Our story', 'Materials', 'Care guide', 'Journal']]].map(([h, ls]) => (
            <div key={h}><h4>{h}</h4>{ls.map(l => <a key={l} href="#top">{l}</a>)}</div>
          ))}
        </div>
        <div className="copy">© 2025 Tamegas. Made to be worn.</div>
      </div></footer>

      <CartDrawer open={open} cart={cart} onClose={() => setOpen(false)} change={change} toast={toast} />
      <div className={`toast ${msg ? 'o' : ''}`}>{msg}</div>
    </>
  )
}
