import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicApi, resolveMediaUrl } from '../services/api';
import { pushDataLayer } from '../utils/gtm';
import SicksaintLogo from '../components/SicksaintLogo';
import { ChannelIcon } from '../components/SocialIcons';
import { DEFAULT_CONTACT, getContactChannels } from '../utils/contact';
import '../assets/muse.css';

const FALLBACK_CATEGORIES = [
  {
    id: 1,
    name: 'Web & IT',
    starting_price_label: 'From $50',
    services: [
      { id: 1, name: 'Website Development', slug: 'website-development', formatted_price: 'From $50', short_description: 'Business site, online store, landing page or redesign.' },
      { id: 2, name: 'Domain & Hosting', slug: 'domain-and-hosting', formatted_price: 'From $50', short_description: 'Domain, transfer, DNS, SSL and hosting setup.' },
      { id: 3, name: 'Software Installation', slug: 'software-installation', formatted_price: 'From $50', short_description: 'Business software installed and configured cleanly.' },
    ],
  },
  {
    id: 2,
    name: 'Digital Marketing',
    starting_price_label: 'From $70',
    services: [
      { id: 4, name: 'Meta Advertising', slug: 'meta-advertising', formatted_price: 'From $70', short_description: 'Facebook & Instagram ads, setup and management.' },
      { id: 5, name: 'Google Ads & Analytics', slug: 'google-ads', formatted_price: 'From $70', short_description: 'Google ads, Business Profile and Analytics setup.' },
    ],
  },
  {
    id: 3,
    name: 'Business Solutions',
    starting_price_label: 'Custom quote',
    services: [
      { id: 6, name: 'Online Business Setup', slug: 'online-business-setup', formatted_price: 'Custom', short_description: 'Shopify store, payments, products and store management.' },
    ],
  },
];

const FALLBACK_WEBSITES = [
  { id: 1, name: 'GlowMedix', slug: 'glowmedix', short_description: 'Skincare & beauty website.', formatted_price: '$250', thumbnail_url: '/assets/glowmedix-website.webp', live_preview_url: 'https://www.glowmedix.co/' },
  { id: 2, name: 'Rooflos', slug: 'rooflos', short_description: 'AI tools directory website.', formatted_price: '$250', thumbnail_url: '/assets/rooflos-website.webp', live_preview_url: 'https://www.rooflos.com/' },
  { id: 3, name: 'Sicksaint Club', slug: 'sicksaint-club', short_description: 'Digital editorial website.', formatted_price: '$250', thumbnail_url: '/assets/sicksaint-club-website.webp', live_preview_url: 'https://sicksaint.club/' },
];

const FALLBACK_FAQS = [
  { id: 1, question: 'What is in the $70 advertising package?', answer: 'One week ads setup, targeting, creative help, monitoring and review. Ad spend separate.' },
  { id: 2, question: 'Do I own my website and domain?', answer: 'Yes. Domain, hosting, ad accounts and files stay under your control.' },
  { id: 3, question: 'How do I start?', answer: 'Message on WhatsApp or submit the inquiry form. You get clear scope, timeline and price before work starts.' },
];

const ESTIMATOR_OPTIONS = [
  { name: 'Website Development', price: 'From $50', note: 'Business site, store, landing page or redesign. Full website package from $300.', label: 'Website' },
  { name: 'Domain & Hosting', price: 'From $50', note: 'Domain, transfer, DNS, SSL and hosting setup.', label: 'Domain & Hosting' },
  { name: 'Meta Advertising', price: 'From $70', note: 'Facebook & Instagram ads setup and management. 1-week campaign package $70.', label: 'Meta Ads' },
  { name: 'Google Ads & Analytics', price: 'From $70', note: 'Google ads, Business Profile and Analytics setup.', label: 'Google Ads' },
  { name: 'Online Business Setup', price: 'Custom quote', note: 'Shopify store, payments, products and store management.', label: 'Shopify / Business' },
  { name: 'Complete Digital Growth', price: '$350+ starting', note: 'Website + domain + Meta Ads + Google Ads + tracking.', label: 'Complete Growth' },
];

const WHY_TABS = [
  { key: 'Ownership', title: 'You own everything', text: 'Domain, hosting, ad accounts and files stay under your control. No lock-in, no agency holding your business hostage.' },
  { key: 'One man', title: 'One man, direct', text: 'You talk directly to the person building it. No layers, no waiting, clear USD scope before work starts.' },
  { key: 'Global', title: 'Pakistan & international', text: 'Remote service for Pakistan and international clients, with clear pricing in USD and direct WhatsApp support.' },
  { key: 'Clean build', title: 'Clean & fast', text: 'Responsive layouts without bloated templates or fabricated numbers. Mobile and desktop tested before handover.' },
];

export default function HomePage() {
  const [data, setData] = useState(null);
  const [miniIndex, setMiniIndex] = useState(0);
  const [carIndex, setCarIndex] = useState(0);
  const [estIndex, setEstIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [budget, setBudget] = useState(70);
  const [scrollPct, setScrollPct] = useState(0);
  const [openDropdown, setOpenDropdown] = useState(null);

  // Quote & Backend Inquiry state
  const [qName, setQName] = useState('');
  const [qEmail, setQEmail] = useState('');
  const [qCountry, setQCountry] = useState('Pakistan');
  const [qService, setQService] = useState('Website Development — from $50');
  const [qMsg, setQMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const monoRef = useRef(null);
  const logoWrapRef = useRef(null);
  const dragXRef = useRef(null);
  const dragMovedRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!openDropdown) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    const onPointerDown = (e) => {
      if (!e.target.closest?.('.drop')) setOpenDropdown(null);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [openDropdown]);

  useEffect(() => {
    publicApi.bootstrap().then(setData).catch(() => {});
  }, []);

  const settings = data?.settings || {
    site_name: 'SICKSAINT',
    contact_email: DEFAULT_CONTACT.email,
    whatsapp_number: DEFAULT_CONTACT.whatsappNumber,
    whatsapp_url: DEFAULT_CONTACT.whatsappUrl,
    business_hours: 'Mon–Sat · 10:00–20:00 PKT',
    studio_location: 'Pakistan & international · Remote',
    currency_code: 'USD',
    currency_symbol: '$',
    footer_summary: 'Website, Shopify, domain and ads — built and set up directly. Clear USD pricing. You own everything.',
    footer_copyright: 'SICKSAINT — All rights reserved',
    socials: {
      instagram: DEFAULT_CONTACT.instagramUrl,
      facebook: DEFAULT_CONTACT.facebookUrl,
    },
  };
  const contactChannels = getContactChannels(settings);

  const categories = data?.service_categories?.length ? data.service_categories : FALLBACK_CATEGORIES;
  const websites = data?.websites_for_sale?.length ? data.websites_for_sale : FALLBACK_WEBSITES;
  const faqs = data?.faqs?.length ? data.faqs : FALLBACK_FAQS;
  const cmsSections = data?.cms_sections || {};
  const heroSec = cmsSections.hero?.content || {};
  const heroEnabled = cmsSections.hero ? cmsSections.hero.is_enabled !== false : true;
  const svcSec = cmsSections.services?.content || {};
  const svcEnabled = cmsSections.services ? cmsSections.services.is_enabled !== false : true;
  const pkgSec = cmsSections.packages?.content || {};
  const pkgEnabled = cmsSections.packages ? cmsSections.packages.is_enabled !== false : true;
  const packagesList = data?.packages?.length ? data.packages : [
    { id: 'p1', badge: '1 WEEK', name: 'Advertising Campaign', price_display: '$70', price_suffix: '/ week', description: 'Ads setup, targeting, creative help, monitoring and review. Ad spend separate.', image_url: '/assets/web-and-it-service.webp', cta_label: 'Inquire on WhatsApp', is_highlighted: false },
    { id: 'p2', badge: 'FULL DELIVERY', name: 'Website Development', price_display: 'From $300', price_suffix: '', description: 'Complete website, mobile + desktop, domain setup and launch. Domain/hosting separate.', image_url: '/assets/digital-marketing-service.webp', cta_label: 'Inquire on WhatsApp', is_highlighted: true },
    { id: 'p3', badge: 'COMPLETE', name: 'Complete Digital Growth', price_display: '$350+', price_suffix: 'starting', description: 'Website + domain + Meta Ads + Google Ads + tracking. Ad spend separate.', image_url: '/assets/business-solutions-service.webp', cta_label: 'Inquire on WhatsApp', is_highlighted: false },
  ];

  const waLink = (text) => {
    const base = settings.whatsapp_url || 'https://wa.me/923165163794';
    return `${base}?text=${encodeURIComponent(text)}`;
  };

  const carouselSec = cmsSections.carousel?.content || {};
  const carouselEnabled = cmsSections.carousel ? cmsSections.carousel.is_enabled !== false : true;

  const carouselSlides = useMemo(() => {
    if (Array.isArray(carouselSec.slides) && carouselSec.slides.length > 0) {
      return carouselSec.slides.map((s) => ({
        img: resolveMediaUrl(s.img) || '/assets/sicksaint-monolith.webp',
        title: s.title || '',
        text: s.text || '',
        price: s.price || '',
        url: s.url || '',
        new_tab: Boolean(s.new_tab),
      }));
    }
    const base = [
      { img: '/assets/sicksaint-monolith.webp', title: 'SICKSAINT Studio', text: 'Digital presence that sells — website, Shopify & ads.', price: 'Explore Services', url: '#services', new_tab: false },
      { img: '/assets/web-and-it-service.webp', title: 'Web & IT Services', text: 'Website, domain, hosting and software setup.', price: 'From $50', url: '/services/website-development', new_tab: false },
      { img: '/assets/digital-marketing-service.webp', title: 'Digital Marketing', text: 'Meta Ads and Google Ads, setup and management.', price: 'From $70', url: '/services/meta-advertising', new_tab: false },
      { img: '/assets/business-solutions-service.webp', title: 'Business Solutions', text: 'Shopify store, payments, products and management.', price: 'Custom quote', url: '/services/online-business-setup', new_tab: false },
    ];
    const siteSlides = websites.map((w) => ({
      img: resolveMediaUrl(w.thumbnail_url) || '/assets/glowmedix-website.webp',
      title: w.name,
      text: w.short_description,
      price: w.formatted_price || '$250',
      url: w.live_preview_url || `/websites-for-sale/${w.slug}`,
      new_tab: Boolean(w.live_preview_url),
    }));
    return [...base, ...siteSlides];
  }, [carouselSec.slides, websites]);

  const handleSlideClick = (slide) => {
    if (dragMovedRef.current) return;
    const url = (slide?.url || '').trim();
    if (!url) return;
    if (url.startsWith('#')) {
      scrollToSection(url);
      return;
    }
    if (url.startsWith('http://') || url.startsWith('https://')) {
      if (slide.new_tab !== false) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = url;
      }
      return;
    }
    if (slide.new_tab) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      navigate(url);
    }
  };

  const allServicesFlat = useMemo(() => {
    return categories.flatMap((c) => c.services || []);
  }, [categories]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allServicesFlat;
    return allServicesFlat.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.short_description || '').toLowerCase().includes(q)
    );
  }, [allServicesFlat, searchQuery]);

  const budgetRecommendation = useMemo(() => {
    if (budget < 70) {
      return { title: 'Web & IT Service — from $50', text: 'Website, domain/hosting or software installation starting service. Clear scope before work.' };
    }
    if (budget < 250) {
      return { title: 'Advertising Campaign — $70/week', text: 'One week Meta/Google ads setup, targeting, creative help, monitoring and review. Ad spend separate.' };
    }
    if (budget < 300) {
      return { title: 'Ready Website — $250', text: 'GlowMedix, Rooflos or Sicksaint Club ready website. Domain handover included in scope.' };
    }
    if (budget < 350) {
      return { title: 'Website Development — from $300', text: 'Complete website, mobile + desktop, domain setup and launch assistance.' };
    }
    return { title: 'Complete Digital Growth — $350+', text: 'Website + domain + Meta Ads + Google Ads + analytics tracking. Best complete package.' };
  }, [budget]);

  const waPreviewText = useMemo(() => {
    let text = `Assalam-o-Alaikum${qName.trim() ? `, I am ${qName.trim()}` : ''}. I am interested in ${qService}. Please share details.`;
    if (qMsg.trim()) text += `\n\n${qMsg.trim()}`;
    return text;
  }, [qName, qService, qMsg]);

  // Animated Canvas Network + Scroll Reveal
  useEffect(() => {
    const cv = canvasRef.current;
    const hero = heroRef.current;
    if (!cv || !hero) return;

    const ctx = cv.getContext('2d');
    let tx = 0.5, ty = 0.5, mx = 0.5, my = 0.5;
    let rafId;

    const resize = () => {
      cv.width = hero.clientWidth * 2;
      cv.height = hero.clientHeight * 2;
    };
    resize();
    window.addEventListener('resize', resize);

    const MAP = [
      '        ####                 #   ##  ########################      ',
      '     ##########            ##### #################################   ',
      '   ##############          ######################################  ',
      '    ############            ###################################    ',
      '     ##########              ################################      ',
      '      ########                ##############################       ',
      '       ######                  ############################        ',
      '        #####        #          ##########################         ',
      '         ####      #####         ########################          ',
      '          ###     ########        ######################           ',
      '          ##     ##########        ####################            ',
      '          #     ############        ##################             ',
      '               #############         ################              ',
      '               ############           ##############               ',
      '                ##########             ############                ',
      '                ########                ##########       ##        ',
      '                 ######                  ########      ######      ',
      '                 #####                    ######      ########     ',
      '                  ###                      ####        ######      ',
      '                  ##                        ##          ####       ',
    ];
    const land = [];
    MAP.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '#') land.push({ x: x / (row.length - 1), y: y / (MAP.length - 1) });
      }
    });
    const cities = [
      { n: 'NYC', x: 0.16, y: 0.3 },
      { n: 'LDN', x: 0.465, y: 0.22 },
      { n: 'DXB', x: 0.6, y: 0.36 },
      { n: 'PK', x: 0.655, y: 0.38, home: true },
      { n: 'SIN', x: 0.76, y: 0.55 },
      { n: 'SYD', x: 0.86, y: 0.78 },
    ];
    const routes = [[3, 1], [3, 2], [3, 4], [1, 0], [2, 4], [4, 5], [3, 0]];
    const start = performance.now();

    const project = (p, W, H, t) => ({
      x: W * 0.31 + p.x * W * 0.66 + (mx - 0.5) * (22 + p.y * 26),
      y: H * 0.14 + p.y * H * 0.58 + (my - 0.5) * 18 + Math.sin(p.x * 3.1 + t * 0.32) * 8,
    });

    const onMove = (e) => {
      const b = hero.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width;
      ty = (e.clientY - b.top) / b.height;
      if (monoRef.current) {
        monoRef.current.style.transform = `translate(${(tx - 0.5) * -8}px, ${(ty - 0.5) * -4}px)`;
      }
    };
    hero.addEventListener('pointermove', onMove);

    const frame = (now) => {
      mx += (tx - mx) * 0.03;
      my += (ty - my) * 0.03;
      const W = cv.width, H = cv.height, t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W * 0.67, H * 0.38, 10, W * 0.67, H * 0.38, W * 0.46);
      g.addColorStop(0, 'rgba(200,49,28,.11)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(237,230,218,.05)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) {
        const a = project({ x: 0, y: i / 4 }, W, H, t);
        const b = project({ x: 1, y: i / 4 }, W, H, t);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(W * 0.64, (a.y + b.y) / 2 - 24, b.x, b.y);
        ctx.stroke();
      }

      land.forEach((p) => {
        const q = project(p, W, H, t);
        const tw = 0.55 + 0.45 * Math.sin(t * 1.25 + p.x * 22 + p.y * 17);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 1.9 + tw * 1.0, 0, 6.283);
        ctx.fillStyle = p.x > 0.6 && p.x < 0.7 && p.y > 0.3 && p.y < 0.48
          ? `rgba(232,130,112,${0.42 + tw * 0.42})`
          : `rgba(237,230,218,${0.16 + tw * 0.32})`;
        ctx.fill();
      });

      routes.forEach((r, ri) => {
        const A = project(cities[r[0]], W, H, t);
        const B = project(cities[r[1]], W, H, t);
        const cx = (A.x + B.x) / 2;
        const cy = Math.min(A.y, B.y) - Math.abs(B.x - A.x) * 0.19 - 32;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.quadraticCurveTo(cx, cy, B.x, B.y);
        ctx.strokeStyle = 'rgba(217,138,124,.30)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        const u = (t * 0.14 + ri * 0.17) % 1, v = 1 - u;
        const x = v * v * A.x + 2 * v * u * cx + u * u * B.x;
        const y = v * v * A.y + 2 * v * u * cy + u * u * B.y;
        ctx.beginPath();
        ctx.arc(x, y, 3.8, 0, 6.283);
        ctx.fillStyle = 'rgba(232,106,88,.95)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, 6.283);
        ctx.fillStyle = 'rgba(200,49,28,.14)';
        ctx.fill();
      });

      ctx.font = '500 16px IBM Plex Mono';
      cities.forEach((c) => {
        const q = project(c, W, H, t);
        const pulse = 1 + 0.3 * Math.sin(t * 2.2 + c.x * 20);
        ctx.beginPath();
        ctx.arc(q.x, q.y, (c.home ? 6.5 : 4.6) * pulse, 0, 6.283);
        ctx.fillStyle = c.home ? '#e86a58' : '#ede6da';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(q.x, q.y, (c.home ? 17 : 13) * pulse, 0, 6.283);
        ctx.strokeStyle = c.home ? 'rgba(232,106,88,.5)' : 'rgba(237,230,218,.24)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = c.home ? 'rgba(232,180,168,.95)' : 'rgba(221,214,200,.66)';
        ctx.fillText(c.n, q.x + 12, q.y - 9);
      });

      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      hero.removeEventListener('pointermove', onMove);
    };
  }, []);

  // Scroll Progress + Reveal Observer
  useEffect(() => {
    const onScroll = () => {
      if (!rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const total = rootRef.current.offsetHeight - window.innerHeight;
      const done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      setScrollPct(total > 0 ? (done / total) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('#ssfull .reveal').forEach((el) => io.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    const id = setInterval(() => {
      setCarIndex((prev) => (prev + 1) % carouselSlides.length);
    }, 4500);
    return () => clearInterval(id);
  }, [carouselSlides.length]);

  const scrollToSection = (id) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBackendInquiry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const res = await publicApi.submitInquiry({
        name: qName || 'Website Visitor',
        email: qEmail,
        country: qCountry || 'Pakistan',
        service_required: qService,
        project_budget: `$${budget} USD`,
        project_details: qMsg || waPreviewText,
        preferred_contact_method: 'whatsapp',
        source_page: 'home',
      });
      pushDataLayer('generate_lead', { event_category: 'inquiry', service: qService });
      setSubmitStatus({ ok: true, text: res.message || 'Inquiry saved! Opening WhatsApp is optional below.' });
      setQMsg('');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Please enter a valid name, email, and project details.';
      setSubmitStatus({ ok: false, text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const miniSlides = [
    { target: '#services', tag: 'Web & IT', sub: 'Website · Domain · Software', title: 'Web & IT Services', price: 'From $50' },
    { target: '#services', tag: 'Marketing', sub: 'Meta Ads · Google Ads', title: 'Digital Marketing', price: 'From $70' },
    { target: '#services', tag: 'Business', sub: 'Shopify · Payments · Products', title: 'Online Business Setup', price: 'Custom quote' },
    { target: '#packages', tag: 'Packages', sub: '$70 ads · $300 website · $350+ growth', title: 'Packages', price: 'View packages' },
    ...websites.map((w) => ({
      target: '#websites',
      tag: w.name,
      sub: w.short_description,
      title: w.name,
      price: `${w.formatted_price || '$250'} · Website`,
    })),
  ];
  const maxMini = Math.max(0, miniSlides.length - 3);

  return (
    <div id="ssfull" ref={rootRef} style={{ boxSizing: 'border-box', overflow: 'hidden', background: '#100e0b', color: '#ede6da', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <div className="scrollBar"><div className="scrollFill" style={{ width: `${scrollPct}%` }} /></div>
      {settings.announcement_enabled && settings.announcement_bar && (
        <div className="ssAnnounce" role="status" aria-live="polite">
          <div className="ssAnnInner">
            <span className="ssAnnDot" aria-hidden="true" />
            <span className="ssAnnText">{settings.announcement_bar}</span>
            <span className="ssAnnDot" aria-hidden="true" />
          </div>
        </div>
      )}

      <div className="hero" id="ssfullHero" ref={heroRef}>
        <img className="heroPhoto" src={resolveMediaUrl(heroSec.desktop_image) || '/assets/sicksaint-monolith.webp'} alt="SICKSAINT monolith" />
        <canvas ref={canvasRef} />
        <div className="shade" />
        <div className="grain" />
        <div className="mono" ref={monoRef}><div className="slab a" /><div className="slit" /><div className="slab b" /></div>

        <nav>
          <a href="#ssfullHero" className="logo" style={{ textDecoration: 'none' }}>
            <SicksaintLogo variant="primary" />
          </a>

          <div className="links">
            <div
              className={`drop ${openDropdown === 'services' ? 'is-open' : ''}`}
              onMouseEnter={() => setOpenDropdown('services')}
              onMouseLeave={() => setOpenDropdown((v) => (v === 'services' ? null : v))}
            >
              <button
                type="button"
                className="dropTrigger"
                aria-expanded={openDropdown === 'services'}
                aria-controls="ss-services-menu"
                onClick={() => setOpenDropdown((v) => (v === 'services' ? null : 'services'))}
              >
                SERVICES <span className="dropCaret" aria-hidden="true">▾</span>
              </button>
              <div id="ss-services-menu" className="panel" role="menu" aria-label="Services menu">
                {categories.map((cat) => (
                  <div key={cat.id} style={{ display: 'block', padding: 0 }}>
                    <h5>{cat.name.toUpperCase()} {cat.starting_price_label ? `· ${cat.starting_price_label.toUpperCase()}` : ''}</h5>
                    {(cat.services || []).map((svc) => (
                      <Link key={svc.slug} to={`/services/${svc.slug}`} role="menuitem" onClick={() => setOpenDropdown(null)} style={{ textDecoration: 'none', display: 'block' }}>
                        <div>{svc.name} <small>{svc.formatted_price}</small></div>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <span className="mobileOnlySvc" onClick={() => scrollToSection('#services')}>SERVICES</span>
            <span onClick={() => scrollToSection('#packages')}>PACKAGES</span>
            <span onClick={() => scrollToSection('#websites')}>WEBSITES</span>
            <span onClick={() => scrollToSection('#faq')}>FAQ</span>
            <div
              className={`drop dropRight ${openDropdown === 'contact' ? 'is-open' : ''}`}
              onMouseEnter={() => setOpenDropdown('contact')}
              onMouseLeave={() => setOpenDropdown((v) => (v === 'contact' ? null : v))}
            >
              <button
                type="button"
                className="dropTrigger"
                aria-expanded={openDropdown === 'contact'}
                aria-controls="ss-contact-menu"
                onClick={() => setOpenDropdown((v) => (v === 'contact' ? null : 'contact'))}
              >
                CONTACT <span className="dropCaret" aria-hidden="true">▾</span>
              </button>
              <div id="ss-contact-menu" className="panel panelRight" role="menu" aria-label="Contact options">
                <h5>DIRECT CHANNELS</h5>
                {contactChannels.map((ch) => (
                  <a
                    key={ch.key}
                    href={ch.href}
                    target={ch.external ? '_blank' : undefined}
                    rel={ch.external ? 'noopener noreferrer' : undefined}
                    role="menuitem"
                    onClick={() => setOpenDropdown(null)}
                    style={{ textDecoration: 'none', display: 'block' }}
                  >
                    <div className="contactMenuItem">
                      <span className="contactMenuLeft">
                        <ChannelIcon channel={ch.key} size={15} />
                        <span>{ch.label}</span>
                      </span>
                      <small>{ch.key === 'email' ? 'Email' : ch.sub}</small>
                    </div>
                  </a>
                ))}
                <Link to="/contact" role="menuitem" onClick={() => setOpenDropdown(null)} style={{ textDecoration: 'none', display: 'block' }}>
                  <div>Inquiry Form <small>→</small></div>
                </Link>
              </div>
            </div>
            <Link to="/contact" className="navLink mobileOnlySvc">CONTACT</Link>
            <a className="start" href={waLink('Assalam-o-Alaikum, I want to start a project with SICKSAINT.')} target="_blank" rel="noopener noreferrer">
              START PROJECT
            </a>
          </div>
        </nav>

        {heroEnabled && (
        <main>
          <div className="eyebrow rise">
            {(!heroSec.eyebrow || /PAKISTAN & INTERNATIONAL/i.test(heroSec.eyebrow))
              ? 'Digital Solutions · Built for Businesses Worldwide'
              : heroSec.eyebrow}
          </div>
          <h1 className="rise">
            {heroSec.heading ? heroSec.heading : (<>Digital presence<br />that <span className="it">sells</span><span className="dot">.</span></>)}
          </h1>
          <div className="rule rise" />
          <p className="lead rise">{heroSec.lead || 'Website, Shopify & ads — built, set up and ready to grow. You own it all.'}</p>
          <div className="svcLine rise">
            <span className="chip" onClick={() => scrollToSection('#services')}>Web &amp; IT <b>from $50</b></span>
            <span className="chip" onClick={() => scrollToSection('#services')}>Digital Marketing <b>from $70</b></span>
            <span className="chip" onClick={() => scrollToSection('#services')}>Business Setup <b>custom</b></span>
          </div>
          <div className="row rise">
            <button type="button" className="primary" onClick={() => scrollToSection(heroSec.primary_cta_url || '#services')}>{heroSec.primary_cta_label || 'See services'}</button>
            <span className="link" onClick={() => scrollToSection(heroSec.secondary_cta_url || '#packages')}>{heroSec.secondary_cta_label || 'See packages'}</span>
          </div>
        </main>
        )}

        <div className="sliderWrap rise">
          <div className="sliderHead">
            <div className="catlabel">FEATURED</div>
            <div className="arrows">
              <button type="button" className="arrow" onClick={() => setMiniIndex((p) => (p - 1 + maxMini + 1) % (maxMini + 1))}>‹</button>
              <button type="button" className="arrow" onClick={() => setMiniIndex((p) => (p + 1) % (maxMini + 1))}>›</button>
            </div>
          </div>
          <div className="viewport">
            <div className="track" style={{ transform: `translateX(${-miniIndex * 34}%)` }}>
              {miniSlides.map((s, idx) => (
                <div key={idx} className={`slide ${idx === miniIndex ? 'active' : ''}`} onClick={() => scrollToSection(s.target)}>
                  <div className="shot"><b>{s.tag}</b>{s.sub}</div>
                  <h4>{s.title}</h4>
                  <span>{s.price}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="progress"><div className="bar" style={{ width: `${((miniIndex + 1) / (maxMini + 1)) * 100}%` }} /></div>
          <div className="dots">
            {Array.from({ length: maxMini + 1 }).map((_, i) => (
              <button key={i} type="button" className={`dotb ${i === miniIndex ? 'active' : ''}`} onClick={() => setMiniIndex(i)} />
            ))}
          </div>
        </div>
      </div>

      <div className="marquee">
        <div className="marqueeTrack">
          Website Development <i>✦</i> <em>Shopify Setup</em> <i>✦</i> Meta Ads <i>✦</i> <em>Google Ads</em> <i>✦</i> Domain &amp; Hosting <i>✦</i> <em>Online Business</em> <i>✦</i> Website Development <i>✦</i> <em>Shopify Setup</em> <i>✦</i> Meta Ads <i>✦</i> <em>Google Ads</em> <i>✦</i> Domain &amp; Hosting <i>✦</i> <em>Online Business</em> <i>✦</i>
        </div>
      </div>

      {carouselEnabled && carouselSlides.length > 0 && (
      <section className="reveal">
        <h2>
          {carouselSec.heading || 'Real work.'}{' '}
          {carouselSec.heading_italic ? <span className="it">{carouselSec.heading_italic}</span> : <span className="it">Swipe it.</span>}
        </h2>
        <div
          className="carousel"
          onPointerDown={(e) => {
            dragXRef.current = e.clientX;
            dragMovedRef.current = false;
          }}
          onPointerMove={(e) => {
            if (dragXRef.current !== null && Math.abs(e.clientX - dragXRef.current) > 10) {
              dragMovedRef.current = true;
            }
          }}
          onPointerUp={(e) => {
            if (dragXRef.current === null) return;
            const dx = e.clientX - dragXRef.current;
            if (dx < -45) setCarIndex((p) => (p + 1) % carouselSlides.length);
            else if (dx > 45) setCarIndex((p) => (p - 1 + carouselSlides.length) % carouselSlides.length);
            dragXRef.current = null;
          }}
        >
          <div className="carTrack" style={{ transform: `translateX(${-carIndex * 100}%)` }}>
            {carouselSlides.map((slide, idx) => (
              <div
                key={idx}
                className={`carSlide ${slide.url ? 'is-clickable' : ''}`}
                role={slide.url ? 'link' : undefined}
                tabIndex={slide.url && idx === carIndex ? 0 : undefined}
                onClick={() => handleSlideClick(slide)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSlideClick(slide);
                  }
                }}
              >
                <img src={slide.img} alt={slide.title} />
                <div className="carCap">
                  <div style={{ minWidth: 0 }}>
                    <h3>{slide.title}</h3>
                    <p>{slide.text}</p>
                  </div>
                  {slide.price ? <div className="carPrice">{slide.price}</div> : null}
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="carBtn carPrev" onClick={(e) => { e.stopPropagation(); setCarIndex((p) => (p - 1 + carouselSlides.length) % carouselSlides.length); }}>‹</button>
          <button type="button" className="carBtn carNext" onClick={(e) => { e.stopPropagation(); setCarIndex((p) => (p + 1) % carouselSlides.length); }}>›</button>
          <div className="carCount">{String(carIndex + 1).padStart(2, '0')} / {String(carouselSlides.length).padStart(2, '0')}</div>
        </div>
        <div className="carThumbs">
          {carouselSlides.map((slide, idx) => (
            <button key={idx} type="button" className={`carThumb ${idx === carIndex ? 'active' : ''}`} onClick={() => setCarIndex(idx)}>
              <img src={slide.img} alt={slide.title} />
            </button>
          ))}
        </div>
        <div className="carDots">
          {carouselSlides.map((_, idx) => (
            <button key={idx} type="button" className={`carDot ${idx === carIndex ? 'active' : ''}`} onClick={() => setCarIndex(idx)} />
          ))}
        </div>
      </section>
      )}

      {svcEnabled && (
      <section className="reveal" id="services">
        <h2>{svcSec.heading ? (<>{svcSec.heading} {svcSec.heading_italic ? <span className="it">{svcSec.heading_italic}</span> : null}</>) : (<>What We <span className="it">Do.</span></>)}</h2>
        <div className="grid">
          {categories.map((cat, idx) => {
            const cls = idx === 0 ? 'web' : idx === 1 ? 'marketing' : 'business';
            const img = idx === 0 ? '/assets/web-and-it-service.webp' : idx === 1 ? '/assets/digital-marketing-service.webp' : '/assets/business-solutions-service.webp';
            return (
              <div key={cat.id} className={`group ${cls}`}>
                <div className="imgWrap"><img className="svcImg" src={img} alt={cat.name} loading="lazy" decoding="async" /></div>
                <div className="num">0{idx + 1} · {cat.name.toUpperCase()}</div>
                <h3>{cat.name}</h3>
                <div className="from">{cat.starting_price_label || 'Custom quote'}</div>
                {(cat.services || []).map((svc) => (
                  <div key={svc.slug} className="service">
                    <b>
                      <Link to={`/services/${svc.slug}`} style={{ textDecoration: 'none' }}>{svc.name}</Link>
                      <span>{svc.formatted_price}</span>
                    </b>
                    <p>{svc.short_description}</p>
                  </div>
                ))}
                <a className="btn" href={waLink(`Assalam-o-Alaikum, I want to request a SICKSAINT ${cat.name} service. Please share details.`)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}>
                  Request service
                </a>
              </div>
            );
          })}
        </div>
      </section>
      )}

      {pkgEnabled && (
      <section className="reveal" id="packages">
        <h2>
          {pkgSec.heading && !/^Simple/i.test(pkgSec.heading)
            ? (<>{pkgSec.heading} {pkgSec.heading_italic ? <span className="it">{pkgSec.heading_italic}</span> : null}</>)
            : (<>Straightforward <span className="it">Packages</span></>)}
        </h2>
        <div className="grid">
          {packagesList.map((pkg) => (
            <div key={pkg.id} className={`card ${pkg.is_highlighted ? 'hot' : ''}`}>
              <img
                className="pkgImg"
                src={resolveMediaUrl(pkg.image_url) || '/assets/web-and-it-service.webp'}
                alt={pkg.name}
                loading="lazy"
              />
              <div className="num">{pkg.badge || 'PACKAGE'}</div>
              <h3>{pkg.name}</h3>
              <div className="price">
                {pkg.price_display} {pkg.price_suffix ? <small>{pkg.price_suffix}</small> : null}
              </div>
              <p className="desc">{pkg.description}{pkg.disclaimer ? ` ${pkg.disclaimer}` : ''}</p>
              <a
                className="btn"
                href={pkg.cta_url || waLink(`Assalam-o-Alaikum, I want to inquire about the ${pkg.name} package (${pkg.price_display}).`)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}
              >
                {pkg.cta_label || 'Inquire on WhatsApp'}
              </a>
            </div>
          ))}
        </div>
      </section>
      )}

      <section className="reveal" id="websites">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h2>Ready websites. <span className="it">Available now.</span></h2>
          </div>
          <Link to="/websites-for-sale" style={{ font: "500 11px 'IBM Plex Mono'", letterSpacing: '.16em', color: '#d98a7c', textDecoration: 'none', marginBottom: 24 }}>ALL WEBSITES →</Link>
        </div>
        <div className="grid">
          {websites.map((site) => (
            <div key={site.slug} className="card">
              <div className="imgWrap">
                <img className="siteImg" src={resolveMediaUrl(site.thumbnail_url) || '/assets/glowmedix-website.webp'} alt={site.name} loading="lazy" decoding="async" />
              </div>
              <h3>{site.name}</h3>
              <p className="desc">{site.short_description}</p>
              <div className="price">{site.formatted_price || '$250'}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                {site.live_preview_url && (
                  <a className="btn" style={{ flex: 1, marginTop: 0, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} href={site.live_preview_url} target="_blank" rel="noopener noreferrer">View Website</a>
                )}
                <a className="btn" style={{ flex: 1, marginTop: 0, background: '#c8311c', borderColor: '#c8311c', color: '#fff', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} href={waLink(`Assalam-o-Alaikum, I am interested in buying ${site.name} (${site.formatted_price || '$250'}).`)} target="_blank" rel="noopener noreferrer">Inquire to Buy</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal">
        <h2>Pick service. <span className="it">See price.</span></h2>
        <div className="estimator">
          <div className="estBox">
            <div className="num">WHAT DO YOU NEED?</div>
            <div className="estOpts">
              {ESTIMATOR_OPTIONS.map((opt, idx) => (
                <button key={opt.name} type="button" className={`estOpt ${estIndex === idx ? 'active' : ''}`} onClick={() => setEstIndex(idx)}>{opt.label}</button>
              ))}
            </div>
            <p className="desc">Tap a service — price and detail update instantly. Final quote on WhatsApp after scope.</p>
            <img className="concept" src="/assets/sicksaint-studio.webp" alt="SICKSAINT studio" loading="lazy" decoding="async" />
          </div>
          <div className="estResult">
            <div className="num">YOUR PICK</div>
            <h3>{ESTIMATOR_OPTIONS[estIndex].name}</h3>
            <div className="estPrice">{ESTIMATOR_OPTIONS[estIndex].price}</div>
            <p>{ESTIMATOR_OPTIONS[estIndex].note}</p>
            <a className="btn" style={{ background: '#c8311c', color: '#fff', borderColor: '#c8311c', textDecoration: 'none', display: 'inline-block', textAlign: 'center' }} href={waLink(`Assalam-o-Alaikum, I am asking about ${ESTIMATOR_OPTIONS[estIndex].name} (${ESTIMATOR_OPTIONS[estIndex].price}).`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="reveal">
        <h2>Your budget. <span className="it">Best package.</span></h2>
        <div className="budgetGrid">
          <div className="budgetBox">
            <div className="num">DRAG BUDGET SLIDER — USD</div>
            <div className="budgetVal">${budget}{budget >= 500 ? '+' : ''}</div>
            <input type="range" min="50" max="500" step="10" value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(237,230,218,.55)', fontSize: 12 }}><span>$50</span><span>$500+</span></div>
          </div>
          <div className="budgetRec">
            <div className="num">RECOMMENDED FOR YOU</div>
            <h3>{budgetRecommendation.title}</h3>
            <p>{budgetRecommendation.text}</p>
            <a className="btn" style={{ background: '#c8311c', color: '#fff', borderColor: '#c8311c', textDecoration: 'none', display: 'inline-block', textAlign: 'center' }} href={waLink(`Assalam-o-Alaikum, my budget is around $${budget}. Interested in ${budgetRecommendation.title}.`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="reveal">
        <h2>How we <span className="it">deliver.</span></h2>
        <div className="steps">
          {[
            ['01', 'Scope & price', 'Goal, package and clear USD scope before work starts.'],
            ['02', 'Setup', 'Layout, domain, tracking and targeting foundations.'],
            ['03', 'Build', 'Website, store or ads built and integrated.'],
            ['04', 'Handover', 'Mobile/desktop testing. Full ownership delivered to you.'],
          ].map(([num, title, desc], idx) => (
            <div key={num} className={`step ${activeStep === idx ? 'active' : ''}`} onClick={() => setActiveStep(idx)}>
              <div className="n">{num}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
        <div className="stepBar"><div className="stepFill" style={{ width: `${(activeStep + 1) * 25}%` }} /></div>
      </section>

      <section className="reveal">
        <h2>Why <span className="it">SICKSAINT.</span></h2>
        <div className="tabs">
          {WHY_TABS.map((tab, idx) => (
            <button key={tab.key} type="button" className={`tab ${activeTab === idx ? 'active' : ''}`} onClick={() => setActiveTab(idx)}>{tab.key}</button>
          ))}
        </div>
        <div className="tabPanel">
          <h3>{WHY_TABS[activeTab].title}</h3>
          <p>{WHY_TABS[activeTab].text}</p>
        </div>
      </section>

      <section className="reveal">
        <h2>Find your <span className="it">service.</span></h2>
        <input className="searchBox" type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search: website, ads, shopify, domain..." />
        <div className="svcRows">
          {filteredServices.map((svc) => (
            <Link key={svc.slug} to={`/services/${svc.slug}`} style={{ textDecoration: 'none' }}>
              <div className="svcRow">
                <div><b>{svc.name}</b><small>{svc.short_description}</small></div>
                <span className="pr">{svc.formatted_price || 'Custom'}</span>
              </div>
            </Link>
          ))}
        </div>
        {filteredServices.length === 0 && <div className="noResult" style={{ display: 'block' }}>No service found. Try: website, ads, shopify.</div>}
      </section>

      <section className="reveal" id="faq">
        <h2>Questions, <span className="it">answered.</span></h2>
        <div className="faq">
          {faqs.map((faq, idx) => (
            <div key={faq.id || idx} className={`item ${openFaq === idx ? 'open' : ''}`}>
              <button type="button" className="q" onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}>
                {faq.question}<em>+</em>
              </button>
              <div className="a"><div>{faq.answer}</div></div>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal" id="contact-section">
        <h2>Send inquiry or <span className="it">WhatsApp message.</span></h2>
        <div className="quoteGrid">
          <form onSubmit={handleBackendInquiry}>
            <input className="field" type="text" required placeholder="Your name *" value={qName} onChange={(e) => setQName(e.target.value)} />
            <input className="field" type="email" required placeholder="Your email *" value={qEmail} onChange={(e) => setQEmail(e.target.value)} />
            <input className="field" type="text" required placeholder="Country *" value={qCountry} onChange={(e) => setQCountry(e.target.value)} />
            <select className="field" value={qService} onChange={(e) => setQService(e.target.value)}>
              <option>Website Development — from $50</option>
              <option>Domain &amp; Hosting — from $50</option>
              <option>Meta Advertising — from $70</option>
              <option>Google Ads &amp; Analytics — from $70</option>
              <option>Online Business Setup — custom quote</option>
              <option>Advertising Campaign — $70/week</option>
              <option>Complete Digital Growth — $350+</option>
              <option>Ready Website — $250</option>
            </select>
            <textarea className="field" placeholder="Tell me about your project..." value={qMsg} onChange={(e) => setQMsg(e.target.value)} />
            {submitStatus && (
              <p style={{ color: submitStatus.ok ? '#86efac' : '#fca5a5', fontSize: 13, marginBottom: 10 }}>{submitStatus.text}</p>
            )}
            <button type="submit" className="btn" disabled={submitting} style={{ background: '#ede6da', color: '#100e0b', borderColor: '#ede6da' }}>
              {submitting ? 'Saving Inquiry...' : 'Submit Inquiry to Studio'}
            </button>
          </form>

          <div className="waPreview">
            <div className="num" style={{ marginBottom: 12 }}>WHATSAPP PREVIEW</div>
            <div className="waBubble">{waPreviewText}</div>
            <a className="btn" href={waLink(waPreviewText)} target="_blank" rel="noopener noreferrer" style={{ background: '#c8311c', color: '#fff', borderColor: '#c8311c', textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}>Send on WhatsApp</a>
          </div>
        </div>
      </section>

      <div className="backTop"><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑ Back to top</button></div>
      <div className="stickyCta">
        <div><b>Start your project</b><small>Services from $50 · Ads from $70 · Websites $250</small></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link className="btn" style={{ background: 'transparent', borderColor: 'rgba(237,230,218,.35)', color: '#ede6da', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} to="/contact">Contact Form</Link>
          <a className="btn" href={waLink('Assalam-o-Alaikum, I want to start a project with SICKSAINT.')} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>Chat on WhatsApp</a>
        </div>
      </div>

      <footer className="reveal">
        <div className="footGrid">
          <div>
            <div className="footLogo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ cursor: 'pointer' }}>
              <SicksaintLogo variant="stacked" responsive={false} />
            </div>
            <p className="footDesc">{settings.footer_summary}</p>
            <div className="socials" aria-label="Social and contact channels">
              {contactChannels.map((ch) => (
                <a
                  key={ch.key}
                  className="soc"
                  href={ch.href}
                  target={ch.external ? '_blank' : undefined}
                  rel={ch.external ? 'noopener noreferrer' : undefined}
                  aria-label={ch.label}
                  style={{ textDecoration: 'none' }}
                >
                  <ChannelIcon channel={ch.key} size={15} />
                  <span>{ch.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="col">
            <h4>SERVICES</h4>
            {allServicesFlat.map((svc) => (
              <Link key={svc.slug} to={`/services/${svc.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
                <div>{svc.name} <small>{svc.formatted_price}</small></div>
              </Link>
            ))}
          </div>

          <div className="col">
            <h4>PACKAGES &amp; WEBSITES</h4>
            <div onClick={() => scrollToSection('#packages')}>Advertising Campaign <small>$70/week</small></div>
            <div onClick={() => scrollToSection('#packages')}>Website Development <small>from $300</small></div>
            <div onClick={() => scrollToSection('#packages')}>Complete Digital Growth <small>$350+</small></div>
            {websites.map((w) => (
              <a key={w.slug} href={w.live_preview_url || '#websites'} target={w.live_preview_url ? '_blank' : undefined} rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
                <div>{w.name} <small>{w.formatted_price || '$250'}</small></div>
              </a>
            ))}
          </div>

          <div>
            <h4>CONTACT</h4>
            <div className="contactRow"><span>WHATSAPP</span><b><a href={settings.whatsapp_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>{settings.whatsapp_number}</a></b></div>
            <div className="contactRow"><span>EMAIL</span><b><a href={`mailto:${settings.contact_email}`} style={{ textDecoration: 'none' }}>{settings.contact_email}</a></b></div>
            <div className="contactRow"><span>HOURS</span><b>{settings.business_hours}</b></div>
            <div className="contactRow"><span>LOCATION</span><b>{settings.studio_location}</b></div>
            <div className="contactRow"><span>CURRENCY</span><b>{settings.currency_code} ({settings.currency_symbol})</b></div>
            <a className="waBtn" href={waLink('Assalam-o-Alaikum, I want to start a project with SICKSAINT.')} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}>Chat on WhatsApp</a>
          </div>
        </div>
        <div className="bottomBar">
          <span><b>SICKSAINT.</b> Digital services studio</span>
          <span style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/websites-for-sale" style={{ textDecoration: 'none' }}>Websites for Sale</Link>
            <Link to="/catalog" style={{ textDecoration: 'none' }}>Catalog</Link>
            <Link to="/contact" style={{ textDecoration: 'none' }}>Contact</Link>
            <a href="/sitemap.xml" style={{ textDecoration: 'none' }}>Sitemap</a>
          </span>
          <span>&copy; {new Date().getFullYear()} {settings.footer_copyright}</span>
        </div>
      </footer>
    </div>
  );
}
