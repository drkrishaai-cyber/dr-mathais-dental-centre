import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, MessageCircle, Phone, Sparkles, X } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

interface BookingModalProps {
  isOpen: boolean;
  initialConcern?: string;
  initialDoctor?: string;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  initialConcern = 'Dental Implants / Full-Arch',
  initialDoctor = 'Any Available Specialist',
  onClose,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [concern, setConcern] = useState(initialConcern);
  const [doctor, setDoctor] = useState(initialDoctor);
  const [visitType, setVisitType] = useState<'In-Clinic (Malad West)' | 'NRI / Tele-Consult'>('In-Clinic (Malad West)');
  const [preferredSlot, setPreferredSlot] = useState('Morning (10 AM – 2 PM)');
  const [submitted, setSubmitted] = useState(false);

  React.useEffect(() => {
    setConcern(initialConcern);
  }, [initialConcern]);

  React.useEffect(() => {
    setDoctor(initialDoctor);
  }, [initialDoctor]);

  if (!isOpen) return null;

  const whatsappText = encodeURIComponent(
    `Hi Dr. Mathai's Dental Centre! I'd like to book a ${visitType} consultation.\nName: ${name || 'Patient'}\nPhone: ${phone || 'N/A'}\nConcern: ${concern}\nPreferred Specialist: ${doctor}\nSlot: ${preferredSlot}`
  );
  const whatsappUrl = `https://wa.me/${CLINIC_INFO.mobileRaw}?text=${whatsappText}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Book Consultation">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span className="card-badge">
            <Sparkles size={13} /> Instant Priority Slot
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.14)',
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

        {!submitted ? (
          <>
            <h3 className="font-display" style={{ fontSize: '1.65rem', marginBottom: 6 }}>
              Book Your Specialist Consult
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 18 }}>
              OMFS &amp; Implantology Consult: ₹1,000 • Pediatric Consult: ₹300 • Malad West, Mumbai
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  className={`triage-chip ${visitType === 'In-Clinic (Malad West)' ? 'selected' : ''}`}
                  onClick={() => setVisitType('In-Clinic (Malad West)')}
                >
                  In-Clinic (Malad West)
                </button>
                <button
                  type="button"
                  className={`triage-chip ${visitType === 'NRI / Tele-Consult' ? 'selected' : ''}`}
                  onClick={() => setVisitType('NRI / Tele-Consult')}
                >
                  NRI / Video Consult
                </button>
              </div>

              <input
                className="input-field"
                type="text"
                placeholder="Your Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                className="input-field"
                type="tel"
                placeholder="WhatsApp / Mobile Number (+91 ...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />

              <select className="input-field" value={concern} onChange={(e) => setConcern(e.target.value)}>
                <option value="Dental Implants / Full-Arch">Dental Implants / All-on-4 / Bridges</option>
                <option value="Wisdom Tooth / Minor Oral Surgery">Wisdom Tooth / Minor Oral Surgery</option>
                <option value="Smile Makeover / Root Canal">Smile Makeover / Microscope Root Canal</option>
                <option value="Jaw Surgery / TMJ / Facial Plastic">Corrective Jaw Surgery / TMJ / Facial Cosmetic</option>
                <option value="Oral Lesion / Cyst / Cancer Screening">Oral Pathology / Cyst / Cancer Screening</option>
                <option value="Pediatric / Family Checkup">Pediatric / Routine Family Checkup</option>
              </select>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <select className="input-field" value={doctor} onChange={(e) => setDoctor(e.target.value)}>
                  <option value="Any Available Specialist">Best-Match Specialist</option>
                  <option value="Dr. C.P. Mathai (₹1,000)">Dr. C.P. Mathai (OMFS • 40 yrs)</option>
                  <option value="Dr. Paul Mathai (₹1,000)">Dr. Paul Mathai (OMFS &amp; Facial Plastic)</option>
                  <option value="Dr. Shraddha Agrawal">Dr. Shraddha Agrawal (Aesthetic &amp; Implants)</option>
                  <option value="Dr. Satish Krishnan Iyer (₹300)">Dr. Satish Iyer (Pediatric • ₹300)</option>
                </select>
                <select className="input-field" value={preferredSlot} onChange={(e) => setPreferredSlot(e.target.value)}>
                  <option value="Morning (10 AM – 2 PM)">Morning (10 AM – 2 PM)</option>
                  <option value="Evening (5 PM – 9 PM)">Evening (5 PM – 9 PM)</option>
                  <option value="Saturday (10 AM – 5 PM)">Saturday (10 AM – 5 PM)</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: 6, width: '100%' }}>
                <CalendarCheck size={17} /> Generate Appointment Request
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ width: '100%', borderColor: 'rgba(46,242,201,0.35)' }}
              >
                <MessageCircle size={17} /> Send Directly on WhatsApp ({CLINIC_INFO.mobile})
              </a>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '16px 6px' }}>
            <CheckCircle2 size={48} color="#2ef2c9" style={{ margin: '0 auto 12px' }} />
            <h3 className="font-display" style={{ fontSize: '1.5rem', marginBottom: 8 }}>
              Slot Brief Prepared!
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
              Your request for <strong>{concern}</strong> ({visitType}, {preferredSlot}) with <strong>{doctor}</strong>{' '}
              is ready. Tap below to confirm instantaneously with the clinic desk via WhatsApp or phone.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn-primary">
                <MessageCircle size={17} /> Confirm via WhatsApp Now
              </a>
              <a href={`tel:${CLINIC_INFO.mobileRaw}`} className="btn-secondary">
                <Phone size={16} /> Call Clinic Desk: {CLINIC_INFO.mobile}
              </a>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
              >
                Back to Site
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
