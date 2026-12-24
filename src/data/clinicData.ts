export interface Doctor {
  id: string;
  name: string;
  role: string;
  credentials: string;
  experience: string;
  fee: string;
  tagline: string;
  highlights: string[];
  image: string;
  fallbackUrl: string;
  badge: string;
  accent: 'mint' | 'gold' | 'violet';
}

export interface ServiceTrack {
  id: string;
  category: 'implants' | 'maxillofacial' | 'aesthetics' | 'family';
  title: string;
  subtitle: string;
  badge: string;
  summary: string;
  procedures: string[];
  clinicalNote: string;
  recommendedDoctor: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  timeAgo: string;
  rating: number;
  tag: string;
  doctorMentioned: string;
  quote: string;
  ownerReply: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  tag: string;
  image: string;
  fallbackUrl: string;
}

export const CLINIC_INFO = {
  name: "Dr. Mathai's Dental Centre",
  shortName: 'DMDC',
  tagline: 'Restoring Smiles. Engineering Confidence.',
  subTagline: 'Dental, Implantology, Maxillofacial & Facial Plastic Surgery Studio',
  googleRating: 4.9,
  googleReviewCount: 506,
  practoRating: 5.0,
  practoStories: 91,
  justdialRating: 4.8,
  justdialRatings: 724,
  legacyYears: '40+',
  address: 'Building 101, Unique Park, Link Rd, near Bank of Baroda & Landmark Restaurant, Padma Nagar, Malad West, Mumbai, Maharashtra 400064',
  shortAddress: '101 Unique Park, Link Rd, Malad West, Mumbai 400064',
  coordinates: { lat: 19.191987, lng: 72.83455 },
  mobile: '+91 90821 31954',
  mobileRaw: '919082131954',
  landline: '022 2888 4781',
  email: 'paulmathai89@gmail.com',
  hours: [
    { days: 'Monday – Friday', time: '10:00 AM – 2:00 PM  •  5:00 PM – 9:00 PM' },
    { days: 'Saturday', time: '10:00 AM – 5:00 PM (Google Verified; call for evening slots)' },
    { days: 'Sunday', time: 'Closed' },
  ],
  links: {
    googleMaps: "https://www.google.com/maps/place/Dr.Mathai's+Dental+Centre/data=!4m2!3m1!1s0x0:0xed3f692f7f90dccd",
    googleSearch: 'https://share.google/uJ0Z1kI3VNJLod5vL',
    practo: 'https://www.practo.com/mumbai/clinic/dr-mathai-s-dental-centre-malad-west',
    facebook: 'https://www.facebook.com/drpaulmathai/',
    instagram: 'https://www.instagram.com/drmathai_facemouthjawsurgery/',
  },
};

export const DOCTORS: Doctor[] = [
  {
    id: 'cp-mathai',
    name: 'Dr. C.P. Mathai',
    role: 'Chief Operating Maxillofacial Surgeon',
    credentials: 'BDS, MDS (Oral & Maxillofacial Surgery, Nair Hospital Dental College)',
    experience: '40 Years Experience',
    fee: '₹1,000 Consult',
    tagline: 'Four decades of precision diagnosis, complex oral surgery & full-mouth rehabilitation.',
    highlights: [
      'BDS (1985) & MDS (1987) — Nair Hospital Dental College',
      '100% Patient Recommendation on Practo (60+ verified votes)',
      'Complex implantology for medically compromised & geriatric patients',
      'Root canals, surgical extractions & multi-unit prosthetics',
    ],
    image: '/images/dr-cp-mathai.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb4Knj0531FPN1yAXYpQffJNTb6g5xpQFK68YoImbwHxSEl_rYHU5g4TgE5epF3rgGG6Ak95iAyPOeNzHNcGuOP1cS1fX0yQ1qld9T3XXkz0xBMVKwDmY9Iv35d7gq2Y_P_VtQKTogPI7Ps=s1360-w1360-h1020',
    badge: '40 YRS LEGACY',
    accent: 'gold',
  },
  {
    id: 'paul-mathai',
    name: 'Dr. Paul Mathai',
    role: 'Maxillofacial, Facial Plastic & Implant Surgeon',
    credentials: 'BDS, MDS (OMFS) • Fellowship in Oral Oncology, Reconstruction & Facial Plastic Surgery',
    experience: '14 Years Experience',
    fee: '₹1,000 Consult',
    tagline: 'Hopes Restored, Burdens Uplifted — board-trained surgical artistry & virtual planning.',
    highlights: [
      'Specialist in Basic & Advanced Oral Implantology & Rehabilitation',
      'Orthognathic (corrective jaw) surgery, TMJ & obstructive sleep apnoea',
      'Oral cancer screening, cysts, tumours & facial trauma reconstruction',
      'International & NRI tele-consultations + rapid trip treatment plans',
    ],
    image: '/images/dr-paul-mathai.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5PTS6oHoFkQNb1_-HA9wFwXmLjurSwfZejK7Sw55_Uj8w0HuuQYikUsXj8HUwQ3ReYt3AbvLVIm1Rtlf5Lz6iaBbDjq5v_swpMZd5lpt9UchErtc8DoGseOl2J_YOE02DXcg0IxEgcRPgE=s1360-w1360-h1020',
    badge: 'FACIAL & JAW OMFS',
    accent: 'mint',
  },
  {
    id: 'shraddha-agrawal',
    name: 'Dr. Shraddha Agrawal',
    role: 'Aesthetic, Restorative & Implant Dentist',
    credentials: 'BDS • Fellowship in Oral Implantology (MUHS)',
    experience: 'Aesthetic & Restorative Lead',
    fee: '₹1,000 / Clinic Consult',
    tagline: 'Healthy Smiles, Brighter Lives — microscope-assisted pain-free restorations & smile design.',
    highlights: [
      'Fellowship-trained in Oral Implantology (MUHS)',
      'Microscope-assisted root canals & anterior aesthetic restorations',
      'Smile makeovers, fractured tooth bonding & full-ceramic crowns',
      'Praised by returning patients for gentle, meticulous care',
    ],
    image: '/images/dr-shraddha-agrawal.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb7XVo67skaJHzoN3KdXQwj3a6AQoaYKXtEXdYhpIcQM212QD8of5rDgDFI7ofvsd3oDeK9-HLS0-7TjBITEnqiDDspycOBIRLE7G4CS_b6-JiU6M-tpUFCkk8CP0n_iCimHXZC-eHS39XMg=s1360-w1360-h1020',
    badge: 'SMILE & AESTHETICS',
    accent: 'violet',
  },
];

export const MULTIDISCIPLINARY_PARTNERS = [
  {
    name: 'Dr. Satish Krishnan Iyer',
    specialty: 'Pediatric & Family Dentist',
    detail: '98% Recommendation (44 votes on Practo) • ₹300 Consult',
  },
  {
    name: 'Cross-Specialty Surgical Board',
    specialty: 'ENT • Plastic Surgery • Dermatology • Ophthalmology • Orthodontics',
    detail: 'Collaborative care inside both clinic & hospital environments',
  },
];

export const SERVICE_TRACKS: ServiceTrack[] = [
  {
    id: 'implantology',
    category: 'implants',
    title: '3D Implantology & Full-Arch Rehab',
    subtitle: 'Single Tooth to All-on-4 / All-on-6 / All-on-8',
    badge: 'DIGITAL WORKFLOW',
    summary:
      'Precision titanium & full-ceramic implant rehabilitation engineered for 10–15+ year longevity, including complex cases in medically compromised patients.',
    procedures: [
      'Single & Multiple Tooth Dental Implants',
      'All-on-4 / All-on-6 / All-on-8 Fixed Full-Arch Bridges',
      '2-Implant Lower Jaw Snap-On Overdentures (vs. 4+ Fixed)',
      'Bone Grafting & Sinus Augmentation',
    ],
    clinicalNote:
      'Transparent cost breakdown based on implant system, porcelain-fused-to-metal vs. full-ceramic zirconia crown, and grafting needs.',
    recommendedDoctor: 'Dr. C.P. Mathai / Dr. Paul Mathai',
  },
  {
    id: 'maxillofacial',
    category: 'maxillofacial',
    title: 'Maxillofacial, Jaw & Facial Plastic Surgery',
    subtitle: 'Face, Jaws, Neck & Airway Reconstruction',
    badge: 'HOSPITAL & CLINIC',
    summary:
      'Board-certified maxillofacial & facial plastic surgery powered by Virtual Surgical Planning (VSP) for functional alignment, trauma, pathology, and aesthetics.',
    procedures: [
      'Corrective Jaw Surgery (Orthognathic) — 6-wk / 9–12 mo roadmap',
      'Pain-Free Impacted Wisdom Tooth & Minor Oral Surgeries',
      'Oral Cancer Screening, Cysts, Tumours & Mucocele Removal',
      'TMJ Disorders, Facial Fractures, Sleep Apnoea & Botox/Fillers/Rhinoplasty',
    ],
    clinicalNote:
      'Comfortable managing medically complex patients across both our Malad West clinic and partner hospital operating rooms.',
    recommendedDoctor: 'Dr. Paul Mathai / Dr. C.P. Mathai',
  },
  {
    id: 'aesthetics',
    category: 'aesthetics',
    title: 'Microscope & Aesthetic Smile Studio',
    subtitle: 'Restorative Precision & Anterior Makeovers',
    badge: 'MICROSCOPE-ASSISTED',
    summary:
      'High-magnification endodontics, seamless front-tooth fracture repairs, and custom crown & bridge architecture built in our in-house dental lab.',
    procedures: [
      'Microscope-Assisted Pain-Free Root Canal Therapy',
      'Smile Makeovers & Chipped Anterior Tooth Reconstruction',
      'Full-Ceramic Crowns & Screw-Retained Bridge Work',
      'Scaling, Polishing & Preventive Enamel Care',
    ],
    clinicalNote:
      '3 dedicated operatories paired with an in-house lab and a strict dedicated autoclave sterilization & disinfection room.',
    recommendedDoctor: 'Dr. Shraddha Agrawal',
  },
  {
    id: 'family',
    category: 'family',
    title: 'Pediatric, Geriatric & NRI Fast-Track Care',
    subtitle: 'Child, Adult, Senior & International Patients',
    badge: 'ALL AGES + NRI',
    summary:
      'A safe, honest conversation space tailored for anxious first-timers, kids, elderly patients, and international visitors needing tightly scheduled multi-step care.',
    procedures: [
      'Dedicated Pediatric Dental Care (₹300 Consult)',
      'Pre-Trip Telephone & Video Consults for UK / Overseas Patients',
      'Geriatric Dentures & Medically Supervised Care',
      'Transparent Second-Opinion & Treatment Plan Explanations',
    ],
    clinicalNote:
      'Wheelchair-accessible Malad West facility with proven outcomes for short-visit overseas patients.',
    recommendedDoctor: 'Dr. Satish Krishnan Iyer & Core Team',
  },
];

export const REVIEW_TAGS = [
  { label: 'All Stories', count: 506 },
  { label: 'implants', count: 15 },
  { label: 'maxillofacial surgeon', count: 15 },
  { label: 'courteous staff', count: 15 },
  { label: 'wisdom tooth extraction', count: 10 },
  { label: 'pain-free procedure', count: 5 },
  { label: 'treatment plan explanation', count: 5 },
  { label: 'cyst removal', count: 2 },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    author: 'Jigar Shah',
    timeAgo: '1 month ago',
    rating: 5,
    tag: 'treatment plan explanation',
    doctorMentioned: 'Dr. C.P. Mathai',
    quote:
      'After struggling with prior dental issues elsewhere, Dr. C.P. Mathai’s decades of experience gave an accurate diagnosis right away. Crystal-clear treatment plan.',
    ownerReply: 'Thank You !',
  },
  {
    id: 'r2',
    author: 'Julie David',
    timeAgo: '3 weeks ago',
    rating: 5,
    tag: 'pain-free procedure',
    doctorMentioned: 'Dr. Paul Mathai',
    quote:
      'Cleaning, polishing, and filling done by Dr. Paul Mathai. Super professional, friendly, and immediately calms anxious patients.',
    ownerReply: 'Thank You !',
  },
  {
    id: 'r3',
    author: 'Rashida Shaikh',
    timeAgo: '4 months ago',
    rating: 5,
    tag: 'implants',
    doctorMentioned: 'Dr. C.P. Mathai & Dr. Paul Mathai',
    quote:
      'Completed my root canal and dental implants seamlessly during a short trip from abroad. Coordinated by Dr. C.P. Mathai and Dr. Paul with zero stress.',
    ownerReply: 'Thank You !',
  },
  {
    id: 'r4',
    author: 'Puneet Seth',
    timeAgo: '3 months ago',
    rating: 5,
    tag: 'pain-free procedure',
    doctorMentioned: 'Dr. Shraddha Agrawal',
    quote:
      'Root canal procedure performed by Dr. Shraddha Agrawal with remarkable care and perfection. Truly effortless experience.',
    ownerReply: 'Thank You !',
  },
  {
    id: 'r5',
    author: 'Romil Butia',
    timeAgo: '3 months ago',
    rating: 5,
    tag: 'maxillofacial surgeon',
    doctorMentioned: 'Dr. Paul Mathai',
    quote:
      'Lower lip mucocele removal handled with immense surgical professionalism and attentive post-treatment follow-up.',
    ownerReply: 'Thank You !',
  },
  {
    id: 'r6',
    author: 'Rajani Singh',
    timeAgo: '3 months ago',
    rating: 5,
    tag: 'implants',
    doctorMentioned: 'Dr. Paul Mathai',
    quote:
      'Dental implant journey with Dr. Paul Mathai stood out for his patience and detailed step-by-step explanations.',
    ownerReply: 'Thank You !',
  },
  {
    id: 'r7',
    author: 'Joseph Rodrigues',
    timeAgo: '4 months ago',
    rating: 5,
    tag: 'implants',
    doctorMentioned: 'Dr. C.P. Mathai & Dr. Shraddha',
    quote:
      'Implants and dentures crafted together by Dr. C.P. Mathai and Dr. Shraddha — comfortable fit and natural aesthetics.',
    ownerReply: 'Thank You !',
  },
  {
    id: 'r8',
    author: 'Sonia K (UK Patient)',
    timeAgo: 'Verified Google Screenshot',
    rating: 5,
    tag: 'courteous staff',
    doctorMentioned: 'Dr. Paul Mathai',
    quote:
      'Got thorough, honest guidance over a telephone consultation all the way from the UK before flying in for treatment.',
    ownerReply: 'Thank You !',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Full-Arch Implant Bridge Craftsmanship',
    caption: 'Custom screw-retained full-arch dental implant bridge engineered for natural bite & longevity.',
    tag: 'Implant Lab',
    image: '/images/implant-arch.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb7jZ1aKA0Ok2i06-QR1TuxdztA3b-HpsfHmlFPNic0-DXNU4T8hwud0xEqRCUA3uTer1RDpef2N8qR7XNDDN7RFJ_WsnuOJaJ4kxqoS6pQHiEt7vnXPl7jQ1HPFla2yuM2PJU-Q=s1360-w1360-h1020',
  },
  {
    id: 'g2',
    title: 'Operatory Comfort & Protective Care',
    caption: 'Relaxed, anxiety-free chairside experience inside our 3-operatory Malad West studio.',
    tag: 'Operatory',
    image: '/images/operatory-care.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb62jXWGS3fC4MbYg6n-oRmJeYThBuQ5Pa7Kn5SydlgWivPImZPwBFGN2uVwc4IotxV17ugMeQPSjAu3bsmlppNO4U9iHfRKxacubI2Kn9BNfBSJ5TnT45Y6tGbaAyEiVPradI7t=s1360-w1360-h1020',
  },
  {
    id: 'g3',
    title: 'Dedicated Autoclave Sterilization Suite',
    caption: 'Separate sterilization & disinfection room strictly dedicated to surgical & dental instruments.',
    tag: 'Sterilization',
    image: '/images/sterilization-room.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb6UsiLHazGzewQU7Mql1gw_gHqL-u-jbYJ2eHMhNePnCmHLPP11yBZH7MnzU-UNPZ_TyA_gyGE6s9oUM8FE82oJu5wYh2VQnhYMkuC3tE6vfmhJCakf-5vqEojAR8zbKBwemgLPug=s1360-w1360-h1020',
  },
  {
    id: 'g4',
    title: 'Our Doctors & Happy Patients',
    caption: 'Dr. C.P. Mathai, Dr. Paul Mathai, Dr. Shraddha Agrawal & clinic team celebrating post-treatment smiles.',
    tag: 'Team & Care',
    image: '/images/team-patients-2.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb63nric94HMh78fGoDOHLNLx4ozzJyodYz9TnB02oFFY1vinE4KMzIF1g3sF9Iu-4gfbhcYewFvmFqoTwDpLXgILIUoQpRAXqmaAPdIybWbH9Ncl2Kq1t6liq9AcW1ruP97fYTP=s1360-w1360-h1020',
  },
  {
    id: 'g5',
    title: 'Honest Consultation Space',
    caption: 'Dedicated consultation office built as a safe, unhurried space for honest treatment conversations.',
    tag: 'Consult Room',
    image: '/images/consultation-office.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb66L-C-fhxxVExJXujWznR1KcrKIadSvKVJCpkyst3_spCF91LUzrQo1Lgo20Q6nXZPCCKCKAjqawH1O48fEeFZOMsCV9vfZJ9Mh9f-jdejvLuwOoufI90dZ0fMsy2is4-j7UAssA=s1360-w1360-h1020',
  },
  {
    id: 'g6',
    title: 'Precision Prosthetic Bridge & Abutments',
    caption: 'Screw-retained implant bridge with precision-milled metal abutment interfaces.',
    tag: 'Prosthodontics',
    image: '/images/implant-bridge-2.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb4kw4tL9vXYpKSvVSNR113JcQOXx4QtQITZXnOBrK-M_VAo7y_8WSFjrnaVubYxnWjhiyDmD0ggVBRgAfKvbMuJKTVM5CT9nXotj21NcGgI0W6GcRuYuqyXJJgCIacF9wBcCINT=s1360-w1360-h1020',
  },
];

export const TRANSFORMATIONS = [
  {
    id: 't1',
    title: 'Anterior Smile Makeover',
    subtitle: 'Upper anterior aesthetic alignment & natural ceramic restoration',
    image: '/images/before-after-smile.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb5dBc855mYaZpV5jJ-FwisPcJIgTcg9VL4YjMtmanm9U-KgIm3kw4Exn4TvQvv6Fdl2ZpfjBK1H4EAiHwMsay-ttZ2lMUMCdJOXG2SMXMPf8L3dPwNA1g274r_6tBVnjU_CUBbyFA=s1360-w1360-h1020',
    badge: 'SMILE DESIGN',
  },
  {
    id: 't2',
    title: 'Fractured Front Tooth Restoration',
    subtitle: 'Seamless shade-matched reconstruction of chipped upper incisor',
    image: '/images/before-after-fracture.jpg',
    fallbackUrl:
      'https://lh3.googleusercontent.com/gps-cs-s/ALf8eb6EeMrpY6ENA97kzwkcpkJ_-S3hgYeUDPE_QATZK1d4h8lGX58NI_3mh5LAQSBMe4jz_M_nUz59Bxl3AA-QXXqXtOB-7zrLG-zq7CNbd3meHOpMNVMxdEeLw5jJ320inPiIHoWt=s1360-w1360-h1020',
    badge: 'RESTORATIVE',
  },
];
