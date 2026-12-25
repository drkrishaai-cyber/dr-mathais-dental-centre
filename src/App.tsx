import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Microscope,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  CLINIC_INFO,
  DOCTORS,
  GALLERY_ITEMS,
  MULTIDISCIPLINARY_PARTNERS,
  REVIEWS,
  REVIEW_TAGS,
  SERVICE_TRACKS,
  TRANSFORMATIONS,
} from './data/clinicData';
import { Dental3DCanvas } from './components/Dental3DCanvas';
import { TiltDoctorCard } from './components/TiltDoctorCard';
import { BookingModal } from './components/BookingModal';

type TrackFilter = 'all' | 'implants' | 'maxillofacial' | 'aesthetics' | 'family';

export function App() {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [reviewTag, setReviewTag] = useState<string>('All Stories');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Booking Modal State
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingConcern, setBookingConcern] = useState('Dental Implants / Full-Arch');
  const [bookingDoctor, setBookingDoctor] = useState('Any Available Specialist');

  // Lightbox for Google Photos
  const [lightbox, setLightbox] = useState<{ src: string; fallback: string; title: string; caption: string } | null>(null);

  // Interactive On-Page Triage State
  const [triageGoal, setTriageGoal] = useState('Dental Implants / Missing Tooth');
  const [triageMode, setTriageMode] = useState('Mumbai In-Clinic');
  const [triageUrgency, setTriageUrgency] = useState('This Week');

  const openBooking = (concern = 'Dental Implants / Full-Arch', doctor = 'Any Available Specialist') => {
    setBookingConcern(concern);
    setBookingDoctor(doctor);
    setBookingOpen(true);
  };

  const filteredTracks = useMemo(() => {
    if (trackFilter === 'all') return SERVICE_TRACKS;
    return SERVICE_TRACKS.filter((t) => t.category === trackFilter);
  }, [trackFilter]);

  const filteredReviews = useMemo(() => {
    if (reviewTag === 'All Stories') return REVIEWS;
    return REVIEWS.filter((r) => r.tag === reviewTag);
  }, [reviewTag]);

  const triageWhatsAppHref = useMemo(() => {
    const msg = encodeURIComponent(
      `Hi Dr. Mathai's Dental Centre! I used your 3D Smile Triage.\n• Goal: ${triageGoal}\n• Visit Type: ${triageMode}\n• Timeline: ${triageUrgency}\nPlease share the earliest consultation slot.`
    );
    return `https://wa.me/${CLINIC_INFO.mobileRaw}?text=${msg}`;
  }, [triageGoal, triageMode, triageUrgency]);

  return (
    <>
      <div className="grid-backdrop" aria-hidden="true" />

      {/* Sticky Glass Navbar */}
      <header className="navbar-shell">
        <div className="navbar">
          <a href="#top" className="brand-lockup" onClick={() => setMobileMenuOpen(false)}>
            <div className="brand-logo-wrap">
              <img
                src="/images/clinic-logo.jpg"
                alt="Dr. Mathai's Dental Centre Emblem"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb71naXPn1OTV0bclxOZ2Toaklw-kQv-Bpe6OAZOYl8gDOd_oAr6P8CGZQZoQUI9QU7UJBpUlzjCRdz_5POAGs1Ujja9Og8hl-2Tz42rD5AsEUzYt6IZIeftsKu2xebJSpn3dHIZ=s1360-w1360-h1020';
                }}
              />
            </div>
            <div className="brand-text-wrap">
              <div className="brand-title">Dr. Mathai&apos;s Dental Centre</div>
              <div className="brand-sub">OMFS • Implants • Aesthetics</div>
            </div>
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            <a href="#top">Home</a>
            <a href="#3d-lab">3D Model</a>
            <a href="#specialties">Services</a>
            <a href="#doctors">Doctors</a>
            <a href="#proof">Results</a>
            <a href="#reviews">Reviews</a>
            <a href="#visit">Visit</a>
          </nav>

          <div className="nav-actions">
            <a href={CLINIC_INFO.links.googleSearch} target="_blank" rel="noreferrer" className="pill-rating">
              <Star size={14} fill="#f4c96b" /> 4.9★ (506)
            </a>
            <button
              type="button"
              className="btn-primary nav-book-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                openBooking();
              }}
            >
              <span className="book-label-full">Book Consult</span>
              <span className="book-label-short">Book</span>
              <ArrowUpRight size={15} />
            </button>
            <button
              type="button"
              className={`menu-toggle-btn ${mobileMenuOpen ? 'active' : ''}`}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileMenuOpen ? 'Close page navigation' : 'Open page navigation'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
              <span className="menu-btn-label">Menu</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav id="mobile-nav-menu" className="mobile-nav-drawer" aria-label="Quick Section Navigation">
            {[
              { label: 'Home', href: '#top', sub: 'Overview & Highlights' },
              { label: '3D Model Lab', href: '#3d-lab', sub: 'Implant • All-on-4 • VSP' },
              { label: 'Services', href: '#specialties', sub: '14 Clinical Treatments' },
              { label: 'Doctors', href: '#doctors', sub: 'Surgical & Aesthetic Team' },
              { label: 'Results & Clinic', href: '#proof', sub: 'Before/After & Sterilization' },
              { label: 'Smile Triage', href: '#triage', sub: '30-Sec Care Finder' },
              { label: '506 Reviews', href: '#reviews', sub: '4.9★ Patient Stories' },
              { label: 'Visit & Hours', href: '#visit', sub: 'Malad West • Link Rd' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-title">{item.label}</span>
                <span className="mobile-nav-sub">{item.sub}</span>
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* HERO SECTION WITH INTERACTIVE 3D WEBGL LAB */}
      <main id="top">
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <div className="eyebrow-pill">
                <span className="pulse-dot" />
                Malad West, Mumbai • 40+ Years Surgical Legacy
              </div>

              <h1 className="hero-title">
                Precision Smiles. <br />
                <span className="gradient-text">Engineered in 3D.</span>
              </h1>

              <p className="hero-desc">
                Mumbai&apos;s multidisciplinary <strong>Dental, Implantology &amp; Maxillofacial Surgery</strong> studio
                on Link Road. From microscope-assisted smile makeovers &amp; pain-free wisdom tooth removals to
                full-arch All-on-4 implants and corrective jaw surgery — built for total clarity and zero anxiety.
              </p>

              <div className="hero-cta-row">
                <button type="button" className="btn-primary" onClick={() => openBooking()}>
                  <CalendarCheck size={17} /> Book Priority Consult
                </button>
                <a href={triageWhatsAppHref} target="_blank" rel="noreferrer" className="btn-secondary">
                  <MessageCircle size={17} color="#2ef2c9" /> WhatsApp Quick Triage
                </a>
                <a href={`tel:${CLINIC_INFO.mobileRaw}`} className="btn-secondary">
                  <Phone size={16} /> {CLINIC_INFO.mobile}
                </a>
              </div>

              <div className="hero-metrics">
                <div className="metric-chip">
                  <div className="metric-val" style={{ color: 'var(--gold)' }}>
                    4.9 ★
                  </div>
                  <div className="metric-lbl">506 Google Reviews • 5.0★ Practo</div>
                </div>
                <div className="metric-chip">
                  <div className="metric-val" style={{ color: 'var(--mint)' }}>
                    40+ Yrs
                  </div>
                  <div className="metric-lbl">Led by MDS Maxillofacial Surgeons</div>
                </div>
                <div className="metric-chip">
                  <div className="metric-val">₹300–₹1K</div>
                  <div className="metric-lbl">Transparent Specialist Consults</div>
                </div>
              </div>
            </div>

            <div id="3d-lab" style={{ scrollMarginTop: 96 }}>
              <Dental3DCanvas />
            </div>
          </div>
        </section>

        {/* KINETIC MARQUEE */}
        <div className="marquee-wrap" aria-hidden="true">
          <div className="marquee-track">
            {[
              '4.9★ Google (506 Reviews)',
              '5.0★ Practo (91 Stories)',
              '4.8★ Justdial (724 Ratings)',
              'Microscope-Assisted Dentistry',
              'Virtual Surgical Planning (VSP)',
              'All-on-4 / All-on-6 / All-on-8 Implants',
              'Dedicated Autoclave Sterilization Suite',
              'In-House Dental Lab & 3 Operatories',
              'NRI & UK Telephone Consultations',
              '4.9★ Google (506 Reviews)',
              '5.0★ Practo (91 Stories)',
              'Microscope-Assisted Dentistry',
              'Virtual Surgical Planning (VSP)',
              'All-on-4 / All-on-6 / All-on-8 Implants',
            ].map((text, idx) => (
              <span key={idx} className="marquee-item">
                <span className="marquee-dot" />
                {text}
              </span>
            ))}
          </div>
        </div>

        {/* SPECIALTIES SECTION */}
        <section id="specialties" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-kicker">14 Clinical Offerings • 4 Focused Tracks</span>
                <h2 className="section-title">Everything Oral, Facial &amp; Implant — Under One Roof</h2>
              </div>
              <p className="section-sub">
                From single-tooth restorations to complex oncology, orthognathic jaw correction &amp; medically
                supervised implants across clinic and hospital environments.
              </p>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter Specialties">
              {(
                [
                  { id: 'all', label: 'All Specialties' },
                  { id: 'implants', label: 'Implants & Full-Arch' },
                  { id: 'maxillofacial', label: 'Maxillofacial & Jaw Surgery' },
                  { id: 'aesthetics', label: 'Microscope & Smile Lab' },
                  { id: 'family', label: 'Pediatric, Geriatric & NRI' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`filter-tab ${trackFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setTrackFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="bento-grid">
              {filteredTracks.map((track) => (
                <article key={track.id} className="glass-card">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <span className="card-badge">{track.badge}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--gold)', fontWeight: 700 }}>
                        {track.recommendedDoctor}
                      </span>
                    </div>
                    <h3 className="font-display" style={{ fontSize: '1.45rem', marginTop: 14, marginBottom: 4 }}>
                      {track.title}
                    </h3>
                    <div style={{ color: 'var(--mint)', fontSize: '0.86rem', fontWeight: 600, marginBottom: 12 }}>
                      {track.subtitle}
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 16 }}>
                      {track.summary}
                    </p>

                    <ul className="proc-list">
                      {track.procedures.map((proc) => (
                        <li key={proc}>
                          <CheckCircle2 size={16} />
                          <span>{proc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="clinical-note">{track.clinicalNote}</div>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => openBooking(track.title, track.recommendedDoctor)}
                    >
                      Book {track.title.split('&')[0].trim()} Slot <ArrowUpRight size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* MEET THE SPECIALISTS (REAL GBP PORTRAITS + 3D TILT) */}
        <section id="doctors" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-kicker">Ethics • Excellence • Experience</span>
                <h2 className="section-title">Two Generations of Surgical Mastery</h2>
              </div>
              <p className="section-sub">
                Hover or tilt each specialist card to explore credentials, fellowship training, and transparent
                consultation fees.
              </p>
            </div>

            <div className="doctors-grid">
              {DOCTORS.map((doc) => (
                <TiltDoctorCard
                  key={doc.id}
                  doctor={doc}
                  onBookDoctor={(docName) => openBooking('Specialist Consultation', docName)}
                />
              ))}
            </div>

            <div className="partner-strip">
              {MULTIDISCIPLINARY_PARTNERS.map((partner) => (
                <div
                  key={partner.name}
                  className="glass-card"
                  style={{ padding: '18px 22px', flexDirection: 'row', alignItems: 'center' }}
                >
                  <div>
                    <div style={{ color: 'var(--mint)', fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase' }}>
                      {partner.specialty}
                    </div>
                    <h4 className="font-display" style={{ fontSize: '1.1rem', margin: '3px 0' }}>
                      {partner.name}
                    </h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.83rem' }}>{partner.detail}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flexShrink: 0 }}
                    onClick={() => openBooking('Pediatric / Cross-Specialty Consult', partner.name)}
                  >
                    Consult
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* REAL GOOGLE PHOTOS: TRANSFORMATIONS & CLINIC VAULT */}
        <section id="proof" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-kicker">Real Clinic Photography • Malad West</span>
                <h2 className="section-title">Clinical Transformations &amp; Inside DMDC</h2>
              </div>
              <p className="section-sub">
                Every photograph below is sourced directly from Dr. Mathai&apos;s Google Business Profile — real
                anterior smile makeovers, full-arch implant bridges, and our dedicated sterilization suite.
              </p>
            </div>

            {/* Before / After Case Spotlights */}
            <div className="proof-grid">
              {TRANSFORMATIONS.map((item) => (
                <div key={item.id} className="ba-card">
                  <div
                    className="ba-frame"
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      setLightbox({
                        src: item.image,
                        fallback: item.fallbackUrl,
                        title: item.title,
                        caption: item.subtitle,
                      })
                    }
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = item.fallbackUrl;
                      }}
                    />
                  </div>
                  <div className="ba-spotlight-bar">
                    <div>
                      <span className="card-badge gold" style={{ marginBottom: 6 }}>
                        {item.badge}
                      </span>
                      <h3 className="font-display" style={{ fontSize: '1.2rem' }}>
                        {item.title}
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>{item.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() =>
                        setLightbox({
                          src: item.image,
                          fallback: item.fallbackUrl,
                          title: item.title,
                          caption: item.subtitle,
                        })
                      }
                    >
                      <ZoomIn size={16} /> Inspect
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Real Clinic Gallery */}
            <div className="gallery-grid">
              {GALLERY_ITEMS.map((item) => (
                <article
                  key={item.id}
                  className="gallery-card"
                  onClick={() =>
                    setLightbox({
                      src: item.image,
                      fallback: item.fallbackUrl,
                      title: item.title,
                      caption: item.caption,
                    })
                  }
                >
                  <div className="gallery-img-box">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = item.fallbackUrl;
                      }}
                    />
                  </div>
                  <div className="gallery-meta">
                    <span className="card-badge">{item.tag}</span>
                    <h4>{item.title}</h4>
                    <p>{item.caption}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE GEN-Z SMILE TRIAGE CTA HUB */}
        <section id="triage" className="section">
          <div className="container">
            <div className="triage-panel">
              <div>
                <span className="card-badge">
                  <Sparkles size={13} /> 30-Second Smart Triage
                </span>
                <h2 className="section-title" style={{ marginTop: 14, marginBottom: 12 }}>
                  Not Sure What You Need? <br />
                  <span className="gradient-text">Build Your Plan in 3 Taps.</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                  Whether you&apos;re in Mumbai for a pain-free root canal, planning full-arch implants, or flying in
                  from abroad (UK / UAE / US) like many of our 5★ patients — pick your goal to pre-fill your instant
                  WhatsApp or priority clinic brief.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={16} color="#2ef2c9" /> Dedicated Autoclave Suite
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Microscope size={16} color="#2ef2c9" /> Operating Microscope
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Stethoscope size={16} color="#f4c96b" /> Medically Complex Safe
                  </span>
                </div>
              </div>

              <div className="triage-form-box">
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--mint)', textTransform: 'uppercase' }}>
                    1. Primary Concern
                  </div>
                  <div className="triage-options">
                    {[
                      'Dental Implants / Missing Tooth',
                      'Wisdom Tooth / Pain Relief',
                      'Smile Makeover / Chipped Tooth',
                      'Jaw Surgery / TMJ / Oral Lesion',
                    ].map((goal) => (
                      <button
                        key={goal}
                        type="button"
                        className={`triage-chip ${triageGoal === goal ? 'selected' : ''}`}
                        onClick={() => setTriageGoal(goal)}
                      >
                        {goal}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--mint)', textTransform: 'uppercase' }}>
                    2. Visit Format &amp; Timeline
                  </div>
                  <div className="triage-options">
                    {['Mumbai In-Clinic', 'NRI / Telephone Consult'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`triage-chip ${triageMode === m ? 'selected' : ''}`}
                        onClick={() => setTriageMode(m)}
                      >
                        {m}
                      </button>
                    ))}
                    {['Urgent / This Week', 'Planning Next Trip'].map((u) => (
                      <button
                        key={u}
                        type="button"
                        className={`triage-chip ${triageUrgency === u ? 'selected' : ''}`}
                        onClick={() => setTriageUrgency(u)}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
                  <a href={triageWhatsAppHref} target="_blank" rel="noreferrer" className="btn-primary">
                    <MessageCircle size={17} /> Send Triage to Clinic WhatsApp
                  </a>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => openBooking(triageGoal, 'Any Available Specialist')}
                  >
                    <CalendarCheck size={16} /> Complete In-Page Priority Request
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* VERIFIED PATIENT REVIEWS */}
        <section id="reviews" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-kicker">4.9★ Across 506 Google Reviews</span>
                <h2 className="section-title">Why Families &amp; NRI Patients Trust DMDC</h2>
              </div>
              <a href={CLINIC_INFO.links.googleSearch} target="_blank" rel="noreferrer" className="btn-gold">
                Read All 506 Google Reviews <ExternalLink size={14} />
              </a>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Filter Reviews by Topic">
              {REVIEW_TAGS.map((tagObj) => (
                <button
                  key={tagObj.label}
                  type="button"
                  className={`filter-tab ${reviewTag === tagObj.label ? 'active' : ''}`}
                  onClick={() => setReviewTag(tagObj.label)}
                >
                  {tagObj.label} ({tagObj.count})
                </button>
              ))}
            </div>

            <div className="reviews-grid">
              {filteredReviews.map((rev) => (
                <article key={rev.id} className="review-card">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div className="review-stars" aria-label="5 stars">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} size={14} fill="#f4c96b" />
                        ))}
                      </div>
                      <span className="card-badge" style={{ fontSize: '0.68rem' }}>
                        {rev.tag}
                      </span>
                    </div>
                    <p className="review-quote">&ldquo;{rev.quote}&rdquo;</p>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--mint)', fontWeight: 600, marginBottom: 8 }}>
                      Care by {rev.doctorMentioned}
                    </div>
                    <div className="review-footer">
                      <span>
                        <strong style={{ color: 'var(--text-primary)' }}>{rev.author}</strong> • {rev.timeAgo}
                      </span>
                      <span style={{ color: 'var(--gold)' }}>Owner replied</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* LOCATION, TIMINGS & CONTACT HUB */}
        <section id="visit" className="section">
          <div className="container">
            <div className="location-grid">
              <div className="glass-card">
                <div>
                  <span className="card-badge">
                    <MapPin size={13} /> Malad West, Mumbai 400064
                  </span>
                  <h2 className="font-display" style={{ fontSize: '1.85rem', marginTop: 14, marginBottom: 10 }}>
                    Visit Dr. Mathai&apos;s Dental Centre
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: 18 }}>
                    {CLINIC_INFO.address}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
                    {CLINIC_INFO.hours.map((row) => (
                      <div
                        key={row.days}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 12,
                          padding: '10px 14px',
                          borderRadius: 12,
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.85rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                          <Clock size={14} color="#2ef2c9" /> {row.days}
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>{row.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <a href={CLINIC_INFO.links.googleMaps} target="_blank" rel="noreferrer" className="btn-primary">
                    <Compass size={16} /> Open Google Maps Directions
                  </a>
                  <a href={`tel:${CLINIC_INFO.mobileRaw}`} className="btn-secondary">
                    <Phone size={16} /> {CLINIC_INFO.mobile}
                  </a>
                  <a href={`mailto:${CLINIC_INFO.email}`} className="btn-secondary">
                    <Mail size={16} /> Email Clinic
                  </a>
                </div>
              </div>

              <div className="glass-card" style={{ justifyContent: 'space-between' }}>
                <div>
                  <span className="card-badge gold">
                    <Award size={13} /> Verified Across Platforms
                  </span>
                  <h3 className="font-display" style={{ fontSize: '1.45rem', marginTop: 14, marginBottom: 8 }}>
                    All Official Channels, Unified
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 16 }}>
                    Wheelchair-accessible ground-floor clinic on Link Road (near Bank of Baroda &amp; Landmark
                    Restaurant). Landline: <strong>{CLINIC_INFO.landline}</strong>.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <a href={CLINIC_INFO.links.practo} target="_blank" rel="noreferrer" className="triage-chip">
                    <div style={{ color: 'var(--mint)', fontSize: '0.75rem' }}>Practo 5.0★</div>
                    <div>91 Patient Stories ↗</div>
                  </a>
                  <a href={CLINIC_INFO.links.instagram} target="_blank" rel="noreferrer" className="triage-chip">
                    <div style={{ color: 'var(--mint)', fontSize: '0.75rem' }}>Instagram</div>
                    <div>@drmathai_facemouthjawsurgery ↗</div>
                  </a>
                  <a href={CLINIC_INFO.links.facebook} target="_blank" rel="noreferrer" className="triage-chip">
                    <div style={{ color: 'var(--gold)', fontSize: '0.75rem' }}>Facebook</div>
                    <div>/drpaulmathai ↗</div>
                  </a>
                  <a href={CLINIC_INFO.links.googleSearch} target="_blank" rel="noreferrer" className="triage-chip">
                    <div style={{ color: 'var(--gold)', fontSize: '0.75rem' }}>Google Profile</div>
                    <div>506 Verified Reviews ↗</div>
                  </a>
                </div>

                <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={() => openBooking()}>
                  Reserve Your Appointment Now <ArrowUpRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div
          className="container"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}
        >
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>Dr. Mathai&apos;s Dental Centre (DMDC)</strong> — Malad West,
            Mumbai • {CLINIC_INFO.tagline}
          </div>
          <div>
            Coordinates: {CLINIC_INFO.coordinates.lat}, {CLINIC_INFO.coordinates.lng} • {CLINIC_INFO.mobile} •{' '}
            <span style={{ opacity: 0.72 }}>3D Jaw Anatomy: BodyParts3D / OrganUI (CC BY-SA 2.1 JP)</span>
          </div>
        </div>
      </footer>

      {/* Floating Gen-Z Quick Action Dock */}
      <div className="floating-dock" role="navigation" aria-label="Quick Actions">
        <a href="#top" className="dock-link dock-hide-mobile">
          3D Lab
        </a>
        <a href="#doctors" className="dock-link dock-hide-mobile">
          Doctors
        </a>
        <a href={`tel:${CLINIC_INFO.mobileRaw}`} className="dock-link">
          <Phone size={14} color="#f4c96b" /> Call
        </a>
        <a href={triageWhatsAppHref} target="_blank" rel="noreferrer" className="dock-link">
          <MessageCircle size={14} color="#2ef2c9" /> WhatsApp
        </a>
        <button
          type="button"
          className="btn-primary"
          style={{ padding: '8px 15px', fontSize: '0.8rem' }}
          onClick={() => openBooking()}
        >
          Book Slot
        </button>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={bookingOpen}
        initialConcern={bookingConcern}
        initialDoctor={bookingDoctor}
        onClose={() => setBookingOpen(false)}
      />

      {/* Photo Lightbox */}
      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)} role="dialog" aria-modal="true">
          <div className="modal-card" style={{ width: 'min(820px, 95vw)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 className="font-display" style={{ fontSize: '1.2rem' }}>
                {lightbox.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close photo"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  color: '#fff',
                  borderRadius: '50%',
                  width: 34,
                  height: 34,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              referrerPolicy="no-referrer"
              style={{ width: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 16, background: '#050811' }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = lightbox.fallback;
              }}
            />
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 12 }}>{lightbox.caption}</p>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
