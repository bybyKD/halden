import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {useNavigate} from 'react-router-dom';
import {TearCanvas} from '../../components/brand/TearCanvas';
import {LogoMark} from '../../components/brand/Logo';
import {ASSETS} from '../../components/brand/tearShader';
import {Modal} from '../../components/ui/Sheet';
import {Button} from '../../components/ui/Button';
import {Field, Input} from '../../components/ui/Field';

const DURATION = 4200;

interface FeatureItem {
  title: string;
  icon: string;
}

interface TabData {
  heading: string;
  body: string;
  items: FeatureItem[];
  tag: string;
  bars: number[];
  highlightIdx: number;
  guideBottom: number;
}

const TABS: TabData[] = [
  {
    heading: 'Enhanced your team productivity',
    body: 'Halden is an advanced analytics tools provide insights into team performance, engagement, and satisfaction.',
    items: [
      {title: 'Insights', icon: '<circle cx="10" cy="10" r="7" /><path d="M10 6v4l2.8 1.6" />'},
      {
        title: 'Engagement',
        icon: '<path d="M3 14l4.5-4.5 3 3L17 6" /><path d="M13 6h4v4" />',
      },
      {
        title: 'Performance',
        icon: '<rect x="3" y="10" width="3" height="7" /><rect x="8.5" y="6" width="3" height="11" /><rect x="14" y="3" width="3" height="14" />',
      },
      {
        title: 'Satisfaction',
        icon: '<path d="M10 17s-6-3.7-6-8.2A3.4 3.4 0 0 1 10 6.5a3.4 3.4 0 0 1 6 2.3C16 13.3 10 17 10 17Z" />',
      },
    ],
    tag: 'Interactions',
    bars: [14, 56, 74, 100, 74, 56, 56],
    highlightIdx: 2,
    guideBottom: 60,
  },
  {
    heading: 'Automate the busywork away',
    body: 'Sequences, reminders and hand-offs run on their own, so reps spend the day talking to customers.',
    items: [
      {title: 'Sequences', icon: '<path d="M3 6h9M3 10h13M3 14h7" /><path d="M14 11l3 3-3 3" />'},
      {
        title: 'Reminders',
        icon: '<path d="M10 3a4.5 4.5 0 0 1 4.5 4.5c0 3.5 1.5 4.5 1.5 4.5H4s1.5-1 1.5-4.5A4.5 4.5 0 0 1 10 3Z" /><path d="M8.5 15.5a1.5 1.5 0 0 0 3 0" />',
      },
      {
        title: 'Routing',
        icon: '<circle cx="4.5" cy="5" r="2" /><circle cx="15.5" cy="5" r="2" /><circle cx="10" cy="15.5" r="2" /><path d="M6 6.5L9 13.5M14 6.5L11 13.5" />',
      },
      {title: 'Hand-offs', icon: '<path d="M4 7h11l-3-3M16 13H5l3 3" />'},
    ],
    tag: 'Tasks saved',
    bars: [40, 48, 62, 70, 96, 30, 22],
    highlightIdx: 4,
    guideBottom: 38,
  },
  {
    heading: 'See the whole pipeline clearly',
    body: 'Live dashboards show where every deal stands and which ones need attention before the week is out.',
    items: [
      {title: 'Forecasts', icon: '<path d="M3 15l4-4 3 2.5L17 5" /><circle cx="17" cy="5" r="1.5" />'},
      {
        title: 'Dashboards',
        icon: '<rect x="3" y="3" width="6" height="6" /><rect x="11" y="3" width="6" height="10" /><rect x="3" y="11" width="6" height="6" /><rect x="11" y="15" width="6" height="2" />',
      },
      {
        title: 'Win rates',
        icon: '<path d="M5 10.5l3.2 3.2L15 6.8" /><circle cx="10" cy="10" r="7.2" />',
      },
      {
        title: 'Cohorts',
        icon: '<circle cx="7.5" cy="8" r="2.5" /><circle cx="13" cy="8.5" r="2" /><path d="M3 16c0-2.4 2-4 4.5-4s4.5 1.6 4.5 4M12 16c.2-1.8 1.4-3 3.2-3 1.4 0 2.5.9 2.8 2.4" />',
      },
    ],
    tag: 'Pipeline',
    bars: [30, 44, 58, 88, 72, 90, 64],
    highlightIdx: 3,
    guideBottom: 50,
  },
  {
    heading: 'Plug into the tools you use',
    body: 'Calendar, inbox, calls and billing connect in a click and stay in sync without a single spreadsheet.',
    items: [
      {
        title: 'Calendar',
        icon: '<rect x="3" y="4.5" width="14" height="12.5" /><path d="M3 8.5h14M6.5 2.5v3M13.5 2.5v3" />',
      },
      {title: 'Inbox', icon: '<rect x="2.5" y="4.5" width="15" height="11" /><path d="M3 5l7 5.5L17 5" />'},
      {
        title: 'Telephony',
        icon: '<path d="M5.5 3.5h2.7l1.2 3.2-1.7 1.3a9.5 9.5 0 0 0 4.3 4.3l1.3-1.7 3.2 1.2v2.7a1.5 1.5 0 0 1-1.6 1.5A11.5 11.5 0 0 1 4 5.1 1.5 1.5 0 0 1 5.5 3.5Z" />',
      },
      {title: 'Billing', icon: '<rect x="2.5" y="5" width="15" height="10" /><path d="M2.5 8.5h15M6 12h3" />'},
    ],
    tag: 'Syncs',
    bars: [52, 92, 66, 60, 78, 36, 44],
    highlightIdx: 1,
    guideBottom: 30,
  },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function useInViewClass<T extends HTMLElement>(className: string, threshold = 0.16) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      el.classList.add(className);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add(className);
            obs.unobserve(el);
          }
        }
      },
      {threshold}
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [className, threshold]);
  return ref;
}

function LogoSet() {
  return (
    <div className="logo-set">
      <div className="logo-cell">
        <span className="wm wm--orbita">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.3" />
            <circle cx="9" cy="9" r="2" fill="currentColor" />
          </svg>
          <span>Orbita</span>
        </span>
      </div>
      <div className="logo-cell">
        <span className="wm wm--quillhub">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5" />
            <path d="M9 3.5V14.5M3.5 9H14.5" stroke="currentColor" strokeWidth="1.2" />
            <polygon points="9,5 11,9 9,13 7,9" fill="currentColor" />
          </svg>
          <span>Quillhub</span>
        </span>
      </div>
      <div className="logo-cell">
        <span className="wm wm--bascule">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6.8" stroke="currentColor" strokeWidth="1.4" />
            <path d="M5 11.5L13 6.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Bascule</span>
        </span>
      </div>
      <div className="logo-cell">
        <span className="wm wm--tessera">tessera</span>
      </div>
      <div className="logo-cell">
        <span className="wm wm--monorow">MONOROW</span>
      </div>
      <div className="logo-cell">
        <span className="wm wm--interlock">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <rect x="1" y="1" width="12" height="12" stroke="currentColor" strokeWidth="1.2" />
            <path d="M4 3.5V10.5M6.5 3.5V10.5M9.5 3.5V10.5" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span>INTERLOCK</span>
        </span>
      </div>
      <div className="logo-cell">
        <span className="wm wm--clove">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <rect x="2.5" y="6" width="8" height="6" rx="3" stroke="currentColor" strokeWidth="1.4" />
            <rect x="7.5" y="6" width="8" height="6" rx="3" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span>clove</span>
        </span>
      </div>
    </div>
  );
}

function FeaturesSection({
  active,
  setActive,
  auto,
  stopAuto,
}: {
  active: number;
  setActive: (index: number) => void;
  auto: boolean;
  stopAuto: () => void;
}) {
  const sectionRef = useInViewClass<HTMLElement>('is-visible');
  const fillRef = useRef<HTMLDivElement>(null);
  const statuesRef = useRef<HTMLImageElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const elapsed = useRef(0);
  const activeRef = useRef(active);
  activeRef.current = active;
  const [displayed, setDisplayed] = useState(active);

  useEffect(() => {
    if (active === displayed) return;
    const t = setTimeout(() => setDisplayed(active), 220);
    return () => clearTimeout(t);
  }, [active, displayed]);

  useEffect(() => {
    if (!auto) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 100);
      last = now;
      if (hover) return;
      elapsed.current += dt;
      if (elapsed.current >= DURATION) {
        elapsed.current = 0;
        setActive((activeRef.current + 1) % TABS.length);
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${Math.min(1, elapsed.current / DURATION)})`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto, hover, setActive]);

  const select = (index: number) => {
    stopAuto();
    elapsed.current = 0;
    if (fillRef.current) fillRef.current.style.transform = 'scaleX(0)';
    setActive(index);
  };

  const data = TABS[displayed];
  const swapping = displayed !== active;

  const handleMediaMove = (e: React.PointerEvent) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    if (statuesRef.current) {
      statuesRef.current.style.transform = `translate3d(${(-nx * 10).toFixed(2)}px, ${(-ny * 10).toFixed(2)}px, 0)`;
    }
    if (chartRef.current) {
      chartRef.current.style.transform = `perspective(900px) translate3d(${(nx * 14).toFixed(2)}px, ${(ny * 14).toFixed(2)}px, 0) rotateY(${(nx * 4).toFixed(2)}deg) rotateX(${(-ny * 4).toFixed(2)}deg)`;
    }
  };

  const resetMedia = () => {
    if (statuesRef.current) statuesRef.current.style.transform = 'translate3d(0,0,0)';
    if (chartRef.current) {
      chartRef.current.style.transform = 'perspective(900px) translate3d(0,0,0) rotateY(0deg) rotateX(0deg)';
    }
  };

  return (
    <section className="features-section" id="features" ref={sectionRef}>
      <div className="features-grid">
        <div className="features-left">
          <div
            className="tab-bar reveal reveal--1"
            role="tablist"
            aria-label="CRM features"
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
          >
            <div className="tab-slab" aria-hidden="true" style={{transform: `translateX(${active * 100}%)`}} />
            <div className="tab-bar-line" aria-hidden="true" style={{transform: `translateX(${active * 100}%)`}}>
              <div className="tab-bar-line-fill" ref={fillRef} />
            </div>
            {['Outreach', 'Automation', 'Analytics', 'Integrations'].map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={i === active}
                className={`tab-btn${i === active ? ' is-active' : ''}`}
                onClick={() => select(i)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={`feature-copy reveal reveal--2${swapping ? ' is-swapping' : ''}`}>
            <h2 className="feature-heading">{data.heading}</h2>
            <p className="feature-body">{data.body}</p>
          </div>

          <div className={`feature-items reveal reveal--3${swapping ? ' is-swapping' : ''}`}>
            {data.items.map((item) => (
              <div className="feature-item" key={item.title}>
                <svg
                  className="feature-item-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{__html: item.icon}}
                />
                <div className="feature-item-title">{item.title}</div>
                <div className="feature-item-desc">Small description in here</div>
              </div>
            ))}
          </div>
        </div>

        <div className="features-right reveal reveal--4">
          <div className="feature-media-wrap" ref={mediaRef} onPointerMove={handleMediaMove} onPointerLeave={resetMedia}>
            <div className="statues-frame">
              <img
                src={ASSETS.statues}
                alt="Sandstone classical statues against cloudy blue sky"
                className="statues-img"
                ref={statuesRef}
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="chart-card-glass" ref={chartRef}>
              <div className="chart-panel">
                <div className="chart-stage">
                  {data.bars.map((height, i) => (
                    <div className="chart-bar-col" key={i}>
                      <div
                        className={`chart-bar${i === data.highlightIdx ? ' is-highlight' : ''}`}
                        style={{'--h': `${height}%`, '--d': `${i * 45}ms`} as CSSProperties}
                      >
                        <span className="chart-bar-mark">
                          <span className="chart-bar-dot" />
                          <span className="chart-bar-dash" />
                        </span>
                      </div>
                    </div>
                  ))}
                  <div className="chart-guide" style={{'--guide-bottom': `${data.guideBottom}%`} as CSSProperties}>
                    <span className="chart-tag">{data.tag}</span>
                    <span className="chart-dashed" />
                  </div>
                </div>
                <div className="chart-days">
                  {DAYS.map((day, i) => (
                    <span className={`chart-day${i === data.highlightIdx ? ' is-highlight' : ''}`} key={day}>
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type ModalState = {kind: 'sales'} | {kind: 'info'; info: 'Privacy' | 'Terms' | 'Status'} | null;

const INFO_COPY: Record<'Privacy' | 'Terms' | 'Status', {sub: string; body: string}> = {
  Privacy: {
    sub: 'Halden Labs Data Protection',
    body: 'Halden processes workspace records strictly under customer instruction, with encryption in transit and at rest and regional data residency options.',
  },
  Terms: {
    sub: 'Halden Labs Master Subscription Terms',
    body: 'Subscriptions include full pipeline analytics, sequence automation, and native calendar and billing integrations under an annual or monthly agreement.',
  },
  Status: {
    sub: 'Halden Platform Operations',
    body: 'All core APIs, sync workers, and real-time analytics pipelines are operating normally across US and EU clusters.',
  },
};

export function LandingPage() {
  const navigate = useNavigate();
  const introRef = useInViewClass<HTMLHeadingElement>('is-revealed');
  const nightRef = useInViewClass<HTMLHeadingElement>('is-revealed');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [modal, setModal] = useState<ModalState>(null);
  const [salesDone, setSalesDone] = useState(false);
  const [salesError, setSalesError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [team, setTeam] = useState('');

  const openSales = () => {
    setDrawerOpen(false);
    setSalesDone(false);
    setSalesError('');
    setModal({kind: 'sales'});
  };

  const submitSales = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setSalesError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSalesError('Please enter a valid work email.');
      return;
    }
    setSalesDone(true);
  };

  const jumpTo = (targetId: string, tabIndex?: number) => {
    setDrawerOpen(false);
    if (tabIndex !== undefined) {
      setAuto(false);
      setActive(tabIndex);
    }
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({behavior: 'smooth'});
    }
  };

  return (
    <div className="landing-root">
      <main className="page-sheet">
        <section className="hero" id="hero">
          <TearCanvas mode={0} tearDuration={2.8} hint="Move to tear the sky" ariaLabel="Interactive torn paper sky revealing an oil painting" />
          <header className="hero-nav">
            <div className="brand-box">
              <a href="#top" className="brand-link">
                <LogoMark />
                <span className="brand-wordmark">Halden</span>
              </a>
              <button type="button" className="menu-btn" aria-label="Open navigation menu" onClick={() => setDrawerOpen(true)}>
                <span />
                <span />
              </button>
            </div>
            <div className="nav-actions">
              <button type="button" className="sign-in-link" onClick={() => navigate('/login')}>
                Sign In
              </button>
              <button type="button" className="btn-primary" onClick={openSales}>
                Contact Sales
              </button>
            </div>
          </header>
        </section>

        <section className="intro-section" id="intro">
          <div className="proof-row">
            <span className="proof-line proof-line--left" aria-hidden="true" />
            <div className="proof-pill">
              <div className="avatar-stack" aria-hidden="true">
                <span className="avatar avatar--1" />
                <span className="avatar avatar--2" />
                <span className="avatar avatar--3" />
                <span className="avatar avatar--4" />
              </div>
              <span className="proof-divider" aria-hidden="true" />
              <span className="proof-text">Used by 1,000+ sales teams</span>
            </div>
            <span className="proof-line proof-line--right" aria-hidden="true" />
          </div>

          <h1 className="intro-headline" ref={introRef}>
            <span className="line-mask">
              <span className="line-inner">All-in-One CRM</span>
            </span>
            <span className="line-mask">
              <span className="line-inner">for Sales Teams</span>
            </span>
          </h1>
        </section>

        <div className="logo-strip" aria-label="Customer logos">
          <div className="logo-track">
            <LogoSet />
            <LogoSet />
            <LogoSet />
          </div>
        </div>

        <FeaturesSection active={active} setActive={setActive} auto={auto} stopAuto={() => setAuto(false)} />

        <section className="night-band" id="night-band">
          <TearCanvas mode={1} tearDuration={3.6} ariaLabel="Interactive torn paper sky revealing a starry night" />
          <div className="night-overlay">
            <h2 className="night-headline" ref={nightRef}>
              <span className="line-mask">
                <span className="line-inner">Turn Data Into</span>
              </span>
              <span className="line-mask">
                <span className="line-inner">Decisions</span>
              </span>
            </h2>
            <div className="night-bottom">
              <p className="night-copy">Every call, email and deal in one place, so the next move is always obvious.</p>
              <button type="button" className="btn-white" onClick={openSales}>
                Contact Sales
              </button>
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <div>© 2026 Halden Labs</div>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => setModal({kind: 'info', info: 'Privacy'})}>
              Privacy
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" className="footer-link" onClick={() => setModal({kind: 'info', info: 'Terms'})}>
              Terms
            </button>
            <span aria-hidden="true">·</span>
            <button type="button" className="footer-link" onClick={() => setModal({kind: 'info', info: 'Status'})}>
              Status
            </button>
          </div>
        </footer>
      </main>

      <div className={`drawer-backdrop${drawerOpen ? ' is-open' : ''}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`nav-drawer${drawerOpen ? ' is-open' : ''}`} aria-hidden={!drawerOpen} aria-label="Site navigation">
        <div>
          <div className="drawer-head">
            <span className="brand-link">
              <LogoMark />
              <span className="brand-wordmark">Halden</span>
            </span>
            <button type="button" className="close-btn" aria-label="Close navigation menu" onClick={() => setDrawerOpen(false)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>
          <nav className="drawer-links">
            {['Outreach', 'Automation', 'Analytics', 'Integrations'].map((label, i) => (
              <button key={label} type="button" className="drawer-link" onClick={() => jumpTo('features', i)}>
                {label}
              </button>
            ))}
            <button type="button" className="drawer-link" onClick={() => jumpTo('night-band')}>
              Platform
            </button>
          </nav>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          <button type="button" className="btn-primary" style={{width: '100%'}} onClick={openSales}>
            Contact Sales
          </button>
          <Button variant="secondary" onClick={() => navigate('/login')} className="w-full">
            Sign In
          </Button>
        </div>
      </aside>

      <Modal
        open={modal?.kind === 'sales'}
        onClose={() => setModal(null)}
        title="Contact Sales"
        subtitle="Tell us about your team and we will follow up within one business day."
      >
        {salesDone ? (
          <div className="border border-hairline bg-[#f6f8fb] p-4 text-[15px] leading-relaxed text-ink">
            Thank you, {name}. Our sales team has received your inquiry for <strong>{email}</strong>.
          </div>
        ) : (
          <form onSubmit={submitSales} noValidate className="flex flex-col gap-3">
            <Field label="Full name" required>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Claire Bennett" />
            </Field>
            <Field label="Work email" required>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="claire@company.com" />
            </Field>
            <Field label="Team size">
              <Input value={team} onChange={(e) => setTeam(e.target.value)} placeholder="25–50 reps" />
            </Field>
            {salesError && <p className="text-[13.5px] text-danger">{salesError}</p>}
            <Button type="submit" size="lg" className="mt-1 w-full">
              Request Demo
            </Button>
          </form>
        )}
      </Modal>

      <Modal
        open={modal?.kind === 'info'}
        onClose={() => setModal(null)}
        title={modal?.kind === 'info' ? modal.info : ''}
        subtitle={modal?.kind === 'info' ? INFO_COPY[modal.info].sub : ''}
      >
        <div className="border border-hairline bg-[#f6f8fb] p-4 text-[15px] leading-relaxed text-ink">
          {modal?.kind === 'info' ? INFO_COPY[modal.info].body : ''}
        </div>
      </Modal>
    </div>
  );
}
