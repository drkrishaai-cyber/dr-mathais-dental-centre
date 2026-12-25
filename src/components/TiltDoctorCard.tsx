import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { Doctor } from '../data/clinicData';

interface TiltDoctorCardProps {
  doctor: Doctor;
  onBookDoctor: (doctorName: string) => void;
}

export const TiltDoctorCard: React.FC<TiltDoctorCardProps> = ({ doctor, onBookDoctor }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgSrc, setImgSrc] = useState(doctor.image);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 9 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <article
      className="doctor-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
    >
      <div className="doctor-photo-wrap">
        <img
          src={imgSrc}
          alt={doctor.name}
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc !== doctor.fallbackUrl) setImgSrc(doctor.fallbackUrl);
          }}
        />
        <div className="doctor-overlay-badges">
          <span className={`card-badge ${doctor.accent === 'gold' ? 'gold' : ''}`}>{doctor.badge}</span>
          <span className="fee-pill">{doctor.fee}</span>
        </div>
      </div>

      <div className="doctor-body">
        <div>
          <div className="doctor-role">{doctor.role}</div>
          <h3 className="doctor-name">{doctor.name}</h3>
          <p className="doctor-creds">{doctor.credentials}</p>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{doctor.tagline}</p>

        <ul className="proc-list" style={{ marginTop: 4 }}>
          {doctor.highlights.map((item) => (
            <li key={item} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <CheckCircle2 size={14} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="btn-gold"
          style={{ marginTop: 'auto', width: '100%' }}
          onClick={() => onBookDoctor(doctor.name)}
        >
          <CalendarCheck size={15} /> Book with {doctor.name}
        </button>
      </div>
    </article>
  );
};
