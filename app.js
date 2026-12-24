/* ==========================================================================
   SFI JNU Unit — Movement Broadsheet & Archive Interactivity
   100% Real Official Media · Zero External Dependencies
   ========================================================================== */

(() => {
  "use strict";

  const HERO_DISPATCHES = [
    {
      kicker: "Dispatch 01 / 04 · Independence",
      titleHTML: 'STUDY <span class="hero-amp">&amp;</span><br />STRUGGLE',
      subline: "Defending public, democratic, scientific & secular education.",
      lead: "Official digital hub of the Students' Federation of India, Jawaharlal Nehru University Unit — archiving real campus marches, public lectures, press statements, and active student struggles.",
      primaryLabel: "★ Join SFI JNU",
      primaryHref: "#spotlight",
      secondaryLabel: "Explore 22 Official Posts",
      secondaryHref: "#gallery"
    },
    {
      kicker: "Dispatch 02 / 04 · Democracy",
      titleHTML: 'DEFEND <span class="hero-amp">&amp;</span><br />DEMOCRACY',
      subline: "Standing united with students and teachers across every school.",
      lead: "Opposing intimidation, censorship, and assaults on academic freedom while safeguarding elected student representation and open spaces of enquiry on campus.",
      primaryLabel: "Read Statements",
      primaryHref: "#pamphlets",
      secondaryLabel: "Campus Calendar",
      secondaryHref: "#events"
    },
    {
      kicker: "Dispatch 03 / 04 · Socialism",
      titleHTML: 'EDUCATION <span class="hero-amp">for</span><br />ALL',
      subline: "Protecting deprivation points, reservations & affordable hostels.",
      lead: "Fighting fee hikes, delayed fellowships, and contractual exploitation so that every learner from every social and regional background thrives in JNU.",
      primaryLabel: "Active Campaigns",
      primaryHref: "#campaigns",
      secondaryLabel: "WhatsApp Channel ↗",
      secondaryHref: "https://whatsapp.com/channel/0029VanLB0I3GJOxJJmZxg0x",
      secondaryExternal: true
    },
    {
      kicker: "Dispatch 04 / 04 · Study & Culture",
      titleHTML: 'THEORY <span class="hero-amp">&amp;</span><br />CULTURE',
      subline: "Open readings, film screenings, theatre & songs of resistance.",
      lead: "Through Red October Study Circle (RoSC) and DASTAK JNU, Teflas and campus avenues stay alive with collective reading, art, debate, and solidarity.",
      primaryLabel: "Explore Collectives",
      primaryHref: "#collectives",
      secondaryLabel: "View Calendar",
      secondaryHref: "#events"
    }
  ];

  const CAMPAIGNS = [
    {
      id: "fee-hike",
      index: "01",
      category: "welfare",
      categoryLabel: "Welfare & Hostels",
      thumb: "assets/fb-hunger-strike-night.jpg",
      title: "Affordable Hostels & Fee Rollback",
      summary: "Keeping JNU's hostel charges, mess bills, and academic fees within reach of every student family.",
      details: [
        "Rollback arbitrary service and utility charges imposed on residential hostel rooms.",
        "Ensure transparent, student-represented mess committees and affordable nutrition.",
        "Expand residential hostel capacity so newly admitted scholars are not pushed into expensive private PGs."
      ]
    },
    {
      id: "fellowships",
      index: "02",
      category: "academics",
      categoryLabel: "Academics",
      thumb: "assets/fb-phd-helpdesk-2026.jpg",
      title: "Protect Research Fellowships",
      summary: "Defending timely disbursal of MCM, non-NET, JRF/SRF, and minority/SC/ST scholarships.",
      details: [
        "Release pending fellowship and contingency disbursements on a predictable monthly schedule.",
        "Increase non-NET fellowship amounts to reflect current living costs in New Delhi.",
        "Protect independent, curiosity-driven and interdisciplinary research across all centres."
      ]
    },
    {
      id: "social-justice",
      index: "03",
      category: "justice",
      categoryLabel: "Social Justice",
      thumb: "assets/fb-reservation-statement.jpg",
      title: "Deprivation Points & Reservation",
      summary: "Safeguarding JNU's inclusive admission architecture, SC/ST/OBC reservation mandates, and regional diversity.",
      details: [
        "Preserve deprivation points for rural, first-generation, and women applicants across programmes.",
        "Defend full implementation of SC/ST/OBC reservations in universities and medical colleges.",
        "Strengthen zero-tolerance grievance cells and accessible support for students with disabilities."
      ]
    },
    {
      id: "library",
      index: "04",
      category: "academics",
      categoryLabel: "Academics",
      thumb: "assets/fb-sss3-memorandum.jpg",
      title: "24x7 Reading Rooms & Labs",
      summary: "Restoring uninterrupted library access, updated journals, and modern laboratory equipment.",
      details: [
        "Keep central library reading rooms open round the clock with adequate ventilation and seating.",
        "Restore subscriptions to essential international journals, archives, and open-access databases.",
        "Upgrade science school lab consumables and computing clusters for equitable thesis work."
      ]
    },
    {
      id: "gender-justice",
      index: "05",
      category: "justice",
      categoryLabel: "Social Justice",
      thumb: "assets/fb-bekhauf-azadi.jpg",
      title: "Safe, Gender-Just Campus",
      summary: "Advocating democratic anti-harassment mechanisms, well-lit pathways, and equal hostel freedoms.",
      details: [
        "Restore democratically elected, student-represented gender sensitisation mechanisms.",
        "Maintain reliable night lighting, campus shuttle frequency, and accessible emergency help points.",
        "Ensure menstrual hygiene vending access and supportive health-centre services."
      ]
    },
    {
      id: "pluralism",
      index: "06",
      category: "culture",
      categoryLabel: "Culture",
      thumb: "assets/fb-books-in-hand.jpg",
      title: "Academic Freedom & Pluralism",
      summary: "Opposing intimidation against scholars, books, screenings, and democratic campus spaces.",
      details: [
        "Stand against censorship and mob intimidation targeting lectures, films, and book discussions.",
        "Celebrate India's freedom struggle, workers and peasants, and multilingual progressive art.",
        "Host regular open-air public lectures, documentary screenings, and cultural resistance nights."
      ]
    }
  ];

  const GALLERY = [
    {
      src: "assets/fb-bekhauf-azadi.jpg",
      category: "marches",
      tag: "March · Facebook",
      title: "Bekhauf Azaadi March",
      caption: "Comrade Deevya addressing students during the Bekhauf Azaadi March on campus.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-save-democracy-march.jpg",
      category: "marches",
      tag: "March · 06 Dec",
      title: "Save Democracy March — Barak Hostel to North Gate",
      caption: "JNUSU call on Mahaparinirvan Diwas defending constitutional values and opposing communal polarisation.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-workers-march.jpg",
      category: "marches",
      tag: "Solidarity · Delhi",
      title: "March of Over One Lakh Workers in Delhi",
      caption: "Reporting the massive workers' march in Delhi and demands for the Indian Labour Conference.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-workers-flags.jpg",
      category: "marches",
      tag: "Rally · Facebook",
      title: "Red Flag Solidarity Rally",
      caption: "Wide view of workers and students rallying together in Delhi under red flags.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-public-meeting.jpg",
      category: "events",
      tag: "Public Meeting · 29 Nov",
      title: "The Indian Working Class's Challenge to the Neoliberal State",
      caption: "SFI JNU public meeting at Teflas with Com. Sudip Dutta, Prof. Jayati Ghosh & Com. Virender Gaur.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-meeting-teflas.jpg",
      category: "events",
      tag: "Meeting · Teflas",
      title: "Study & Struggle Public Meeting",
      caption: "Speakers addressing students and workers beneath the SFI Study & Struggle banner at Teflas.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-tdor-vigil.jpg",
      category: "events",
      tag: "Vigil · 20 Nov",
      title: "Candlelight Vigil — Transgender Day of Remembrance",
      caption: "Sabarmati Dhaba vigil honouring lives lost to anti-transgender violence.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-books-in-hand.jpg",
      category: "marches",
      tag: "Protest · 19 Nov",
      title: "Books in Hand Protest — Sabarmati Dhaba",
      caption: "SFI JNU protest against vandalism of SFI bookstalls in West Bengal.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-campus-rally.jpg",
      category: "marches",
      tag: "Campus Rally · Facebook",
      title: "Campus Solidarity March",
      caption: "Students marching along the JNU campus avenue with flags and placards.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-hunger-strike-night.jpg",
      category: "marches",
      tag: "Movement · Sabarmati T-Point",
      title: "Indefinite Hunger Strike — Night Gathering",
      caption: "Students gathered at Sabarmati T-Point in solidarity during the indefinite hunger strike.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-workers-solidarity.jpg",
      category: "statements",
      tag: "Solidarity · Facebook",
      title: "Solidarity with Protesting Contract Workers of JNU",
      caption: "Official SFI JNU flyer standing with contractual workers and worker-student unity.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-reservation-statement.jpg",
      category: "statements",
      tag: "Statement · PhD 2026–27",
      title: "Reservation Violation in PhD Admissions",
      caption: "SFI JNU analysis examining reservation roster compliance in the JNU PhD Prospectus 2026–27.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-sss3-memorandum.jpg",
      category: "statements",
      tag: "Memorandum · SSS-3",
      title: "CHS Room 334 Mic & Smart Board Memorandum",
      caption: "SFI JNU submitted a memorandum to the CHS Chairperson demanding classroom audio and smart board repairs.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-delhi-air-statement.jpg",
      category: "statements",
      tag: "Statement · Delhi AQI",
      title: "Who Has the Right to Breathe Clean Air?",
      caption: "Cover graphic for SFI JNU's note on Delhi's air quality crisis and public health accountability.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-phd-helpdesk-2026.jpg",
      category: "posters",
      tag: "Helpdesk · PhD 2026",
      title: "SFI JNU 2026 PhD Admission Helpdesk",
      caption: "Verified unit and JNUSU councillor contacts with WhatsApp group QR for PhD interview applicants.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/fb-mahaparinirvan.jpg",
      category: "posters",
      tag: "Poster · 06 Dec",
      title: "Mahaparinirvan Diwas — Dr. B.R. Ambedkar",
      caption: "Commemorative poster remembering Baba Saheb Ambedkar on December 6.",
      url: "https://www.facebook.com/sfijnuunit/",
      linkLabel: "Facebook ↗"
    },
    {
      src: "assets/post-join.jpg",
      category: "posters",
      tag: "Membership · 31 Oct 2026",
      title: "Join SFI JNU — Study & Struggle",
      caption: "Official membership poster with QR codes, student rally photo, and unit contacts.",
      url: "https://x.com/sfijnuunit/status/2116445710501753095",
      linkLabel: "Original on X ↗"
    },
    {
      src: "assets/post-lecture.jpg",
      category: "events",
      tag: "Public Lecture · 18 Aug 2026",
      title: "Mapping Inclusion — SSS II",
      caption: "Public lecture on deprivation points, reservation, and SC/ST medical seats with Prof. N. Sukumar & Prof. Pradeep K. Shinde.",
      url: "https://x.com/sfijnuunit/status/2089570779294044618",
      linkLabel: "Original on X ↗"
    },
    {
      src: "assets/post-statement.jpg",
      category: "statements",
      tag: "Statement · 14 Aug 2026",
      title: "Hindutva Intimidation Cannot Be the Measure of Democracy",
      caption: "Page 1 of the official SFI JNU Unit press statement on Prof. Zoya Hasan's cancelled lecture.",
      url: "https://x.com/sfijnuunit/status/2088329169700897001",
      linkLabel: "Original on X ↗"
    },
    {
      src: "assets/post-independence.jpg",
      category: "posters",
      tag: "Poster · 15 Aug 2026",
      title: "Independence Day — Workers & Peasants",
      caption: "15th August poster quoting 'Kaun banaya Hindustan — Bharat ke mazdoor kisan'.",
      url: "https://x.com/sfijnuunit/status/2088538807159406650",
      linkLabel: "Original on X ↗"
    },
    {
      src: "assets/post-history-thread.jpg",
      category: "statements",
      tag: "Thread · 15 Aug 2026",
      title: "Role of RSS in India's Freedom Struggle",
      caption: "Cover graphic for SFI JNU's 6-part historical thread published on X.",
      url: "https://x.com/sfijnuunit/status/2088541283988226074",
      linkLabel: "Original on X ↗"
    },
    {
      src: "assets/banner-march.jpg",
      category: "marches",
      tag: "March · Official Banner",
      title: "Student-Teacher Solidarity March",
      caption: "Real photograph from @sfijnuunit banner showing SFI flags and JNUTA marchers demanding equal education.",
      url: "https://x.com/sfijnuunit",
      linkLabel: "@sfijnuunit on X ↗"
    }
  ];

  const PARCHAS = [
    {
      id: "st-phd-res",
      date: "PhD 2026–27",
      topic: "Statement",
      title: "Reservation Violation in JNU PhD Admissions Prospectus 2026–27",
      summary: "Official SFI JNU data analysis examining statutory reservation shortfalls and roster implementation in PhD admissions.",
      imageSrc: "assets/fb-reservation-statement.jpg",
      body: [
        "Published on SFI JNU Unit's official Facebook page, this statement documents centre-wise discrepancies in SC/ST/OBC reservation compliance and calls for transparent roster implementation across PhD admissions.",
        "Open the original graphic below to zoom in and read every table in full clarity."
      ],
      externalUrl: "https://www.facebook.com/sfijnuunit/",
      externalLabel: "Visit SFI JNU on Facebook ↗"
    },
    {
      id: "st-workers",
      date: "Campus",
      topic: "Statement",
      title: "SFI Stands in Solidarity with Protesting Contract Workers of JNU",
      summary: "Official solidarity note affirming worker-student unity and demanding the protection of contractual workers' rights.",
      imageSrc: "assets/fb-workers-solidarity.jpg",
      body: [
        "SFI JNU Unit affirmed full solidarity with protesting contractual workers demanding fair wages, timely payments, safe working conditions, and dignity on campus.",
        "Inspect the original solidarity flyer directly in the gallery viewer."
      ],
      externalUrl: "https://www.facebook.com/sfijnuunit/",
      externalLabel: "Visit SFI JNU on Facebook ↗"
    },
    {
      id: "st-delhi-air",
      date: "Public Health",
      topic: "Education",
      title: "Who Has the Right to Breathe Clean Air? — Delhi AQI Note",
      summary: "Explainer questioning air-quality monitoring gaps, industrial emissions, and working-class exposure across Delhi.",
      imageSrc: "assets/fb-delhi-air-statement.jpg",
      body: [
        "Drawing on Delhi's recurring severe AQI spikes, this SFI JNU carousel highlights the unequal burden of pollution on workers, students, and informal settlements while calling for accountable public-health policy."
      ],
      externalUrl: "https://www.facebook.com/sfijnuunit/",
      externalLabel: "Visit SFI JNU on Facebook ↗"
    },
    {
      id: "st-sss3-memo",
      date: "Memorandum",
      topic: "Statement",
      title: "CHS Room 334 — Microphone & Smart Board Repair Memorandum",
      summary: "Formal student memorandum submitted to the Centre for Historical Studies (SSS-3) Chairperson for classroom infrastructure.",
      imageSrc: "assets/fb-sss3-memorandum.jpg",
      body: [
        "SFI JNU submitted a written memorandum to the CHS Chairperson requesting a functional microphone and repair of the malfunctioning smart board in SSS-3 Room No. 334 to improve audibility and teaching accessibility."
      ],
      externalUrl: "https://www.facebook.com/sfijnuunit/",
      externalLabel: "Visit SFI JNU on Facebook ↗"
    },
    {
      id: "st-01",
      date: "14 Aug 2026",
      topic: "Statement",
      title: "Hindutva Intimidation Cannot Be the Measure of Democracy",
      summary: "Official SFI JNU Unit condemnation of the cancellation of Prof. Zoya Hasan's Independence Day address at Sardar Patel Vidyalaya.",
      imageSrc: "assets/post-statement.jpg",
      body: [
        "The Students' Federation of India, JNU, unequivocally condemns the cancellation of Prof. Zoya Hasan's address at Sardar Patel Vidyalaya's Independence Day celebration following VHP protests outside the school and Delhi Police intervention.",
        "Prof. Zoya Hasan, eminent political scientist, former JNU faculty member and Professor Emerita, had been invited to address school students on pluralism. Click 'View Original Image' to read the scanned official statement published on @sfijnuunit."
      ],
      externalUrl: "https://x.com/sfijnuunit/status/2088329169700897001",
      externalLabel: "Open on X ↗"
    },
    {
      id: "p-01",
      date: "Thread · Aug 26",
      topic: "Education",
      title: "Role of RSS in India's Freedom Struggle (6-Part Thread)",
      summary: "Historical explainer published by SFI JNU Unit on Independence Day via X.",
      imageSrc: "assets/post-history-thread.jpg",
      body: [
        "Published on 15 August 2026 by @sfijnuunit on X as a six-part historical thread examining documents and positions during the Indian freedom movement.",
        "Follow the original link below to read the full published thread on X."
      ],
      externalUrl: "https://x.com/sfijnuunit/status/2088541283988226074",
      externalLabel: "Open on X ↗"
    },
    {
      id: "p-02",
      date: "Charter",
      topic: "Education",
      title: "Why Public Universities Must Stay Affordable",
      summary: "Core SFI JNU perspective on public funding, social mobility, deprivation points, and inclusive education.",
      body: [
        "Public higher education is a democratic investment in society's shared future. When fees rise or scholarships stall, classrooms narrow to only those who can pay private alternatives.",
        "SFI JNU stands for expanding public allocations, protecting scholarships, upholding deprivation points, and keeping campuses democratically governed."
      ]
    },
    {
      id: "p-03",
      date: "Starter Guide",
      topic: "Primer",
      title: "Study & Struggle: Reading & Participation Guide",
      summary: "How incoming students can connect with SFI JNU helpdesks, lectures, and official channels.",
      body: [
        "Join directly via the official membership Google Form (https://forms.gle/joGdgYzSRzpbCAcL7), follow our WhatsApp Channel (whatsapp.com/channel/0029VanLB0I3GJOxJJmZxg0x), email sfijnuunitofficial@gmail.com, or contact President Utsa (+91 89027 38022) and Secretary Sagar (+91 77770 65165)."
      ],
      externalUrl: "https://forms.gle/joGdgYzSRzpbCAcL7",
      externalLabel: "Open Membership Form ↗"
    }
  ];

  const EVENTS = [
    {
      id: "ev-save-democracy-dec",
      organiser: "JNUSU",
      day: "06",
      month: "Dec",
      year: 2026,
      isoDate: "20261206T210000",
      isoEnd: "20261206T230000",
      type: "JNUSU · March",
      title: "Save Democracy March — Mahaparinirvan Diwas",
      venue: "Barak Hostel to JNU North Gate · 9:00 PM",
      description: "March commemorating Dr. B.R. Ambedkar's Mahaparinirvan Diwas and pledging to protect constitutional values and campus democracy.",
      baseCount: 72
    },
    {
      id: "ev-working-class-nov",
      organiser: "SFI",
      day: "29",
      month: "Nov",
      year: 2026,
      isoDate: "20261129T160000",
      isoEnd: "20261129T180000",
      type: "SFI JNU · Public Meeting",
      title: "The Indian Working Class's Challenge to the Neoliberal State",
      venue: "Teflas, JNU · 4:00 PM",
      description: "In solidarity with the Workers' Parliament March — with Com. Sudip Dutta (All India President, CITU), Prof. Jayati Ghosh & Com. Virender Gaur.",
      baseCount: 58
    },
    {
      id: "ev-tdor-vigil-nov",
      organiser: "SFI",
      day: "20",
      month: "Nov",
      year: 2026,
      isoDate: "20261120T170000",
      isoEnd: "20261120T190000",
      type: "SFI JNU · Vigil",
      title: "Candlelight Vigil — Transgender Day of Remembrance",
      venue: "Sabarmati Dhaba, JNU · 5:00 PM",
      description: "Candlelight vigil honouring lives lost to anti-transgender violence and affirming dignity, equality, and self-identification.",
      baseCount: 46
    },
    {
      id: "ev-books-in-hand-nov",
      organiser: "SFI",
      day: "19",
      month: "Nov",
      year: 2026,
      isoDate: "20261119T173000",
      isoEnd: "20261119T193000",
      type: "SFI JNU · Protest",
      title: "Books in Hand Protest",
      venue: "Sabarmati Dhaba, JNU · 5:30 PM",
      description: "Campus demonstration protesting the vandalism of SFI bookstalls in West Bengal and defending democratic reading spaces.",
      baseCount: 51
    },
    {
      id: "ev-rosc-kollontai",
      organiser: "RoSC",
      day: "13",
      month: "Nov",
      year: 2026,
      isoDate: "20261113T170000",
      isoEnd: "20261113T190000",
      type: "RoSC · Study Circle",
      title: "The Social Basis of the Women Question — Alexandra Kollontai",
      venue: "Teflas, JNU · 5:00 PM (13 Nov 2026)",
      description: "Reading and discussion session organised by Red October Study Circle (@roscjnu) exploring Kollontai's writing on women's liberation.",
      baseCount: 38
    },
    {
      id: "ev-rosc-marx-film",
      organiser: "RoSC",
      day: "26",
      month: "Oct",
      year: 2026,
      isoDate: "20261026T210000",
      isoEnd: "20261026T233000",
      type: "RoSC · Film Screening",
      title: "The Young Karl Marx (dir. Raoul Peck)",
      venue: "Teflas, JNU · 9:00 PM (26 Oct 2026)",
      description: "Screening and open discussion hosted by Red October Study Circle (@roscjnu) on the early formation of Marx and Engels' ideas.",
      baseCount: 44
    },
    {
      id: "ev-dastak-storytelling",
      organiser: "Dastak",
      day: "23",
      month: "Sep",
      year: 2026,
      isoDate: "20260923T210000",
      isoEnd: "20260923T223000",
      type: "Dastak · Cultural Show",
      title: "A Storytelling Show: Circle of Life — Ijaz Ahmed",
      venue: "Teflas, JNU · 9:00 PM (23 Sept)",
      description: "Live storytelling evening presented by Dastak JNU (@dastakjnu), the progressive student cultural forum.",
      baseCount: 49
    },
    {
      id: "ev-lecture-aug26",
      organiser: "SFI",
      day: "18",
      month: "Aug",
      year: 2026,
      isoDate: "20260818T160000",
      isoEnd: "20260818T180000",
      type: "Public Lecture",
      title: "Mapping Inclusion: Deprivation Points & Reservation",
      venue: "In front of SSS II, JNU · 4:00 PM (18 Aug 2026)",
      description: "With Prof. N. Sukumar (Pol. Sc., DU) and Prof. Pradeep K. Shinde (CISLS, JNU) — examining deprivation points and SC/ST reservation in UP medical colleges.",
      baseCount: 64
    }
  ];

  const CHARTER_CONTENT = {
    eyebrow: "SFI JNU Unit · Core Demands",
    title: "Independence, Democracy, Socialism",
    meta: "Students' Federation of India — Jawaharlal Nehru University Unit",
    paragraphs: [
      "Working to defend JNU as a vibrant, affordable, secular, scientific, and democratically governed public university welcoming learners from every region and social background."
    ],
    bullets: [
      "Affordable Education: Reject arbitrary tuition, registration, and hostel fee hikes.",
      "Scholarships & Research: Ensure timely fellowship disbursals and adequate contingency grants.",
      "Social Justice: Uphold deprivation points, constitutional reservations, and accessible infrastructure.",
      "24x7 Campus Life: Maintain round-the-clock library rooms, health services, and safe lighting.",
      "Democratic Spaces: Defend free enquiry, pluralism, and elected student representation."
    ]
  };

  /* ---------------- Helpers ---------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg) {
    const toast = $("#toast");
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  function copyText(value, label = "Copied to clipboard.") {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(() => showToast(label)).catch(() => fallbackCopy(value, label));
    } else {
      fallbackCopy(value, label);
    }
  }

  function fallbackCopy(value, label) {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
    showToast(label);
  }

  /* ---------------- Scroll Progress & Header Spy ---------------- */
  const header = $("#site-header");
  const scrollProgress = $("#scroll-progress");
  const navLinks = $$("#primary-nav .nav-link");
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function handleScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;

    let activeId = "";
    const marker = y + 180;
    observedSections.forEach((sec) => {
      if (sec.offsetTop <= marker) activeId = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${activeId}`);
    });
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ---------------- Full-Screen Index Drawer ---------------- */
  const mobileToggle = $("#mobile-toggle");
  const indexDrawer = $("#index-drawer");
  const toggleLabel = $(".toggle-label", mobileToggle);

  function setDrawerOpen(open) {
    mobileToggle.setAttribute("aria-expanded", String(open));
    indexDrawer.hidden = !open;
    toggleLabel.textContent = open ? "Close" : "Index";
    document.body.style.overflow = open ? "hidden" : "";
  }

  mobileToggle.addEventListener("click", () => {
    setDrawerOpen(indexDrawer.hidden);
  });

  indexDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  /* ---------------- One-Click Copy Buttons ---------------- */
  document.addEventListener("click", (e) => {
    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      const val = copyBtn.dataset.copy;
      const lbl = copyBtn.dataset.copyLabel || "Value";
      copyText(val, `${lbl} copied.`);
      return;
    }

    const inspectEl = e.target.closest("[data-inspect-src]");
    if (inspectEl) {
      const src = inspectEl.dataset.inspectSrc;
      const idx = GALLERY.findIndex((item) => item.src === src);
      if (idx !== -1) openLightbox(idx, GALLERY);
      return;
    }

    const jumpFilter = e.target.closest("[data-jump-event-filter]");
    if (jumpFilter) {
      const target = jumpFilter.dataset.jumpEventFilter;
      activeEventFilter = target;
      $$("#event-filters .filter-chip").forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.efilter === target);
      });
      renderEvents();
    }
  });

  /* ---------------- Keyboard Trigger for Inspectable Figures ---------------- */
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-inspect-src]:not(button):not(a)")) {
      e.preventDefault();
      const idx = GALLERY.findIndex((item) => item.src === e.target.dataset.inspectSrc);
      if (idx !== -1) openLightbox(idx, GALLERY);
    }
  });

  /* ---------------- Hero 4-Plate Broadsheet Carousel ---------------- */
  const hero = $(".hero");
  const slides = $$(".hero-slide");
  const heroTabs = $$(".hero-tab");
  const heroToggle = $("#hero-toggle");
  const heroKicker = $("#hero-kicker");
  const heroTitle = $("#hero-title");
  const heroSubline = $("#hero-subline");
  const heroLead = $("#hero-lead");
  const heroPrimaryCta = $("#hero-primary-cta");
  const heroSecondaryCta = $("#hero-secondary-cta");

  let activeSlide = 0;
  let heroPaused = false;
  let heroInterval = null;
  const SLIDE_DURATION = 7000;

  function setSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === activeSlide));
    heroTabs.forEach((tab, i) => {
      const isActive = i === activeSlide;
      tab.classList.remove("is-active");
      void tab.offsetWidth; // restart progress bar animation cleanly
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    const data = HERO_DISPATCHES[activeSlide];
    if (data) {
      heroKicker.textContent = data.kicker;
      heroTitle.innerHTML = data.titleHTML;
      heroSubline.textContent = data.subline;
      heroLead.textContent = data.lead;
      heroPrimaryCta.textContent = data.primaryLabel;
      heroPrimaryCta.href = data.primaryHref;
      heroSecondaryCta.textContent = data.secondaryLabel;
      heroSecondaryCta.href = data.secondaryHref;
      if (data.secondaryExternal) {
        heroSecondaryCta.target = "_blank";
        heroSecondaryCta.rel = "noopener noreferrer";
      } else {
        heroSecondaryCta.removeAttribute("target");
        heroSecondaryCta.removeAttribute("rel");
      }
    }
  }

  function startHeroAuto() {
    clearInterval(heroInterval);
    hero.classList.toggle("is-paused", heroPaused);
    if (heroPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    heroInterval = setInterval(() => setSlide(activeSlide + 1), SLIDE_DURATION);
  }

  heroTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setSlide(Number(tab.dataset.slideTarget));
      startHeroAuto();
    });
  });

  $("#hero-prev").addEventListener("click", () => {
    setSlide(activeSlide - 1);
    startHeroAuto();
  });

  $("#hero-next").addEventListener("click", () => {
    setSlide(activeSlide + 1);
    startHeroAuto();
  });

  heroToggle.addEventListener("click", () => {
    heroPaused = !heroPaused;
    heroToggle.setAttribute("aria-pressed", String(heroPaused));
    heroToggle.setAttribute("aria-label", heroPaused ? "Play slideshow" : "Pause slideshow");
    heroToggle.innerHTML = heroPaused ? "&#9654;" : "&#10074;&#10074;";
    startHeroAuto();
  });

  // Touch swipe on hero image stage
  const heroVisual = $("#hero-visual");
  let heroTouchStartX = 0;
  heroVisual.addEventListener("touchstart", (e) => {
    heroTouchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  heroVisual.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - heroTouchStartX;
    if (Math.abs(dx) > 48) {
      setSlide(activeSlide + (dx < 0 ? 1 : -1));
      startHeroAuto();
    }
  }, { passive: true });

  startHeroAuto();

  /* ---------------- Count-Up Stats & Scroll Reveal ---------------- */
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateCounter(el) {
    const target = parseFloat(el.dataset.countTarget);
    const decimals = Number(el.dataset.countDecimals || 0);
    const suffix = el.dataset.countSuffix || "";
    const plain = el.dataset.countPlain === "true";
    if (Number.isNaN(target) || prefersReduced) {
      el.textContent = (plain ? Math.round(target) : target.toFixed(decimals)) + suffix;
      return;
    }
    const start = plain ? 1900 : 0;
    const duration = 1100;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + (target - start) * eased;
      el.textContent = (plain ? Math.round(val) : val.toFixed(decimals)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  $$("[data-count-target]").forEach((el) => counterObserver.observe(el));

  if (!prefersReduced && "IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach((el) => revealObs.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- Vision / Unit Tabs ---------------- */
  const edTabs = $$(".ed-tab");
  const edPanels = $$(".ed-panel");
  edTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("aria-controls");
      edTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      edPanels.forEach((panel) => {
        const show = panel.id === targetId;
        panel.hidden = !show;
        panel.classList.toggle("is-active", show);
      });
    });
  });

  /* ---------------- Typeset Modal Reader / Charter ---------------- */
  const modalBackdrop = $("#modal-backdrop");
  const modalClose = $("#modal-close");
  const modalEyebrow = $("#modal-eyebrow");
  const modalTitle = $("#modal-title");
  const modalMeta = $("#modal-meta");
  const modalBody = $("#modal-body");
  const modalActions = $("#modal-actions");
  let lastFocused = null;

  function openModal({ eyebrow, title, meta, paragraphs = [], bullets = [], actions = [] }) {
    lastFocused = document.activeElement;
    modalEyebrow.textContent = eyebrow || "";
    modalTitle.textContent = title || "";
    modalMeta.textContent = meta || "";
    modalBody.innerHTML = "";
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      modalBody.appendChild(p);
    });
    if (bullets.length) {
      const ul = document.createElement("ul");
      bullets.forEach((b) => {
        const li = document.createElement("li");
        li.textContent = b;
        ul.appendChild(li);
      });
      modalBody.appendChild(ul);
    }
    modalActions.innerHTML = "";
    actions.forEach((act) => {
      if (act.href) {
        const a = document.createElement("a");
        a.href = act.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.className = act.className || "btn btn-outline-dark";
        a.textContent = act.label;
        modalActions.appendChild(a);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = act.className || "btn btn-outline-dark";
        btn.textContent = act.label;
        btn.addEventListener("click", act.onClick);
        modalActions.appendChild(btn);
      }
    });
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    if (modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  $("#open-charter-btn").addEventListener("click", () => {
    openModal({
      ...CHARTER_CONTENT,
      actions: [
        {
          label: "Join SFI JNU",
          className: "btn btn-primary",
          onClick: () => {
            closeModal();
            document.getElementById("join").scrollIntoView({ behavior: "smooth" });
          }
        },
        {
          label: "Copy Charter",
          className: "btn btn-outline-dark",
          onClick: () => {
            copyText(CHARTER_CONTENT.bullets.map((b, i) => `${i + 1}. ${b}`).join("\n"), "Charter points copied.");
          }
        }
      ]
    });
  });

  /* ---------------- Campaigns Grid with Real Evidence Thumbnails ---------------- */
  const campaignGrid = $("#campaign-grid");
  function renderCampaigns(filter = "all") {
    const items = filter === "all" ? CAMPAIGNS : CAMPAIGNS.filter((c) => c.category === filter);
    campaignGrid.innerHTML = "";
    items.forEach((c) => {
      const card = document.createElement("article");
      card.className = "campaign-card";
      card.innerHTML = `
        <div>
          <div class="card-head">
            <span class="card-index">${c.index}</span>
            <div class="card-evidence-thumb" title="Related real unit media">
              <img src="${c.thumb}" alt="" />
            </div>
          </div>
          <span class="card-category">${c.categoryLabel}</span>
          <h3>${c.title}</h3>
          <p>${c.summary}</p>
        </div>
        <div class="campaign-foot">
          <span class="demand-count">${c.details.length} core demands</span>
          <button class="card-action" type="button">Read demands <span aria-hidden="true">&rarr;</span></button>
        </div>
      `;
      card.querySelector(".card-action").addEventListener("click", () => {
        const gIdx = GALLERY.findIndex((g) => g.src === c.thumb);
        const actions = [{ label: "Follow on WhatsApp ↗", className: "btn btn-primary", href: "https://whatsapp.com/channel/0029VanLB0I3GJOxJJmZxg0x" }];
        if (gIdx !== -1) {
          actions.push({
            label: "Inspect Related Plate",
            className: "btn btn-outline-dark",
            onClick: () => { closeModal(); openLightbox(gIdx, GALLERY); }
          });
        }
        openModal({
          eyebrow: `Campaign ${c.index} · ${c.categoryLabel}`,
          title: c.title,
          meta: "SFI JNU Unit — Active Demand Charter",
          paragraphs: [c.summary],
          bullets: c.details,
          actions
        });
      });
      campaignGrid.appendChild(card);
    });
  }
  renderCampaigns();

  $$("#campaign-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#campaign-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      renderCampaigns(chip.dataset.filter);
    });
  });

  /* ---------------- Exhibition Wall Archive & Zoom Filmstrip Lightbox ---------------- */
  const galleryGrid = $("#gallery-grid");
  const galleryCount = $("#gallery-count");
  const gallerySearch = $("#gallery-search");
  const gallerySearchClear = $("#gallery-search-clear");
  const viewButtons = $$(".view-toggle button");

  const lightboxBackdrop = $("#lightbox-backdrop");
  const lightboxStage = $("#lightbox-stage");
  const lightboxImg = $("#lightbox-img");
  const lightboxTitle = $("#lightbox-title");
  const lightboxCaption = $("#lightbox-caption");
  const lightboxLink = $("#lightbox-link");
  const lightboxDownload = $("#lightbox-download");
  const lightboxCounter = $("#lightbox-counter");
  const lightboxZoomBtn = $("#lightbox-zoom");
  const lightboxCopyLink = $("#lightbox-copy-link");
  const lightboxFilmstrip = $("#lightbox-filmstrip");

  let activeGalleryFilter = "all";
  let activeGalleryQuery = "";
  let activeGalleryItems = GALLERY;
  let lightboxIndex = 0;
  let isZoomed = false;

  function setLightboxZoom(zoom) {
    isZoomed = zoom;
    lightboxStage.classList.toggle("is-zoomed", zoom);
    lightboxZoomBtn.setAttribute("aria-pressed", String(zoom));
    lightboxZoomBtn.textContent = zoom ? "Fit 1×" : "Zoom 1.65×";
    if (!zoom) {
      lightboxStage.scrollTop = 0;
      lightboxStage.scrollLeft = 0;
    }
  }

  function renderFilmstrip() {
    lightboxFilmstrip.innerHTML = "";
    activeGalleryItems.forEach((item, idx) => {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = `film-thumb ${idx === lightboxIndex ? "is-active" : ""}`;
      thumb.setAttribute("aria-label", `Jump to ${item.title}`);
      thumb.innerHTML = `<img src="${item.src}" alt="" />`;
      thumb.addEventListener("click", () => openLightbox(idx, activeGalleryItems));
      lightboxFilmstrip.appendChild(thumb);
    });
    const activeThumb = lightboxFilmstrip.children[lightboxIndex];
    if (activeThumb?.scrollIntoView) {
      activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  function openLightbox(idx, items = activeGalleryItems) {
    activeGalleryItems = items.length ? items : GALLERY;
    lightboxIndex = (idx + activeGalleryItems.length) % activeGalleryItems.length;
    const item = activeGalleryItems[lightboxIndex];
    setLightboxZoom(false);
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${String(lightboxIndex + 1).padStart(2, "0")} / ${String(activeGalleryItems.length).padStart(2, "0")} · ${item.tag}`;
    lightboxDownload.href = item.src;
    lightboxDownload.download = item.src.split("/").pop();
    if (item.url) {
      lightboxLink.href = item.url;
      lightboxLink.textContent = item.linkLabel || "Source ↗";
      lightboxLink.hidden = false;
    } else {
      lightboxLink.hidden = true;
    }
    lightboxBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    renderFilmstrip();
  }

  function closeLightbox() {
    if (lightboxBackdrop.hidden) return;
    setLightboxZoom(false);
    lightboxBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function renderGallery() {
    const q = activeGalleryQuery.trim().toLowerCase();
    const items = GALLERY.filter((item) => {
      const catOk = activeGalleryFilter === "all" || item.category === activeGalleryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    activeGalleryItems = items;
    galleryGrid.innerHTML = "";
    galleryCount.textContent = `Showing ${items.length} of ${GALLERY.length} plates`;

    if (!items.length) {
      galleryGrid.innerHTML = `<div class="gallery-empty" style="column-span:all;">No official plates match "${q}". Clear your search or switch category.</div>`;
      return;
    }

    items.forEach((item, idx) => {
      const realIndex = String(GALLERY.indexOf(item) + 1).padStart(2, "0");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "poster-card";
      btn.setAttribute("aria-label", `Inspect official plate: ${item.title}`);
      btn.innerHTML = `
        <span class="poster-frame">
          <span class="poster-index-badge">${realIndex}</span>
          <img src="${item.src}" alt="${item.title}" />
        </span>
        <span class="poster-meta">
          <span class="poster-tag">${item.tag}</span>
          <h3>${item.title}</h3>
          <p>${item.caption}</p>
        </span>
      `;
      btn.addEventListener("click", () => openLightbox(idx, items));
      galleryGrid.appendChild(btn);
    });
  }
  renderGallery();

  $$("#gallery-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#gallery-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      activeGalleryFilter = chip.dataset.gfilter;
      renderGallery();
    });
  });

  gallerySearch.addEventListener("input", () => {
    activeGalleryQuery = gallerySearch.value;
    gallerySearchClear.hidden = !activeGalleryQuery;
    renderGallery();
  });

  gallerySearchClear.addEventListener("click", () => {
    gallerySearch.value = "";
    activeGalleryQuery = "";
    gallerySearchClear.hidden = true;
    gallerySearch.focus();
    renderGallery();
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      viewButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      galleryGrid.classList.toggle("is-sheet", view === "sheet");
    });
  });

  $("#lightbox-close").addEventListener("click", closeLightbox);
  $("#lightbox-prev").addEventListener("click", () => openLightbox(lightboxIndex - 1));
  $("#lightbox-next").addEventListener("click", () => openLightbox(lightboxIndex + 1));
  lightboxZoomBtn.addEventListener("click", () => setLightboxZoom(!isZoomed));
  lightboxImg.addEventListener("click", () => setLightboxZoom(!isZoomed));
  lightboxCopyLink.addEventListener("click", () => {
    const item = activeGalleryItems[lightboxIndex];
    if (item?.url) copyText(item.url, "Source URL copied.");
  });
  lightboxBackdrop.addEventListener("click", (e) => {
    if (e.target === lightboxBackdrop) closeLightbox();
  });

  let lbTouchStartX = 0;
  lightboxStage.addEventListener("touchstart", (e) => {
    if (!isZoomed) lbTouchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  lightboxStage.addEventListener("touchend", (e) => {
    if (isZoomed) return;
    const dx = e.changedTouches[0].clientX - lbTouchStartX;
    if (Math.abs(dx) > 54) openLightbox(lightboxIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------------- Statements & Parcha Reading Room ---------------- */
  const parchaList = $("#parcha-list");
  function renderParchas(filter = "all") {
    const items = filter === "all" ? PARCHAS : PARCHAS.filter((p) => p.topic === filter);
    parchaList.innerHTML = "";
    items.forEach((p) => {
      const row = document.createElement("article");
      row.className = "parcha-row";
      const thumbHTML = p.imageSrc
        ? `<img src="${p.imageSrc}" alt="" />`
        : `<span class="parcha-thumb-placeholder">Text<br/>Docket</span>`;
      row.innerHTML = `
        <div class="parcha-date">${p.date}<br /><small>${p.topic}</small></div>
        <div class="parcha-thumb">${thumbHTML}</div>
        <div class="parcha-content">
          <h3>${p.title}</h3>
          <p>${p.summary}</p>
        </div>
        <button class="btn btn-outline-dark btn-sm" type="button">Read &rarr;</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        const actions = [];
        if (p.imageSrc) {
          const gIdx = GALLERY.findIndex((g) => g.src === p.imageSrc);
          if (gIdx !== -1) {
            actions.push({
              label: "Inspect Original Scan",
              className: "btn btn-primary",
              onClick: () => { closeModal(); openLightbox(gIdx, GALLERY); }
            });
          }
        }
        actions.push({
          label: "Copy Summary",
          className: "btn btn-outline-dark",
          onClick: () => copyText(`${p.title} — ${p.summary}`, "Statement summary copied.")
        });
        if (p.externalUrl) {
          actions.push({
            label: p.externalLabel || "Open Source ↗",
            className: "btn btn-outline-dark",
            href: p.externalUrl
          });
        }
        openModal({
          eyebrow: `${p.date} · ${p.topic}`,
          title: p.title,
          meta: "SFI JNU Unit — Official Reading Room",
          paragraphs: p.body,
          actions
        });
      });
      parchaList.appendChild(row);
    });
  }
  renderParchas();

  $$("#pamphlet-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#pamphlet-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      renderParchas(chip.dataset.pfilter);
    });
  });

  /* ---------------- Campus Dispatch Calendar + .ics Export ---------------- */
  const STORAGE_KEY = "sfi_jnu_rsvps_v2";
  let rsvps = {};
  try { rsvps = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { rsvps = {}; }
  let activeEventFilter = "all";

  function downloadICS(ev) {
    const clean = (s) => (s || "").replace(/[,;]/g, "\\$&").replace(/\n/g, " ");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//SFI JNU Unit//Campus Dispatch//EN",
      "BEGIN:VEVENT",
      `UID:${ev.id}@sfijnuunit`,
      `DTSTART:${ev.isoDate}`,
      `DTEND:${ev.isoEnd}`,
      `SUMMARY:${clean(ev.title)}`,
      `LOCATION:${clean(ev.venue)}`,
      `DESCRIPTION:${clean(ev.description)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${ev.id}.ics`);
  }

  const eventList = $("#event-list");
  const savedEventCount = $("#saved-event-count");

  function renderEvents() {
    const savedTotal = EVENTS.filter((ev) => Boolean(rsvps[ev.id])).length;
    if (savedEventCount) savedEventCount.textContent = String(savedTotal);

    const items = EVENTS.filter((ev) => {
      if (activeEventFilter === "all") return true;
      if (activeEventFilter === "saved") return Boolean(rsvps[ev.id]);
      return ev.organiser === activeEventFilter;
    });

    eventList.innerHTML = "";
    if (!items.length) {
      eventList.innerHTML = `<div style="padding:2.5rem 0;font-family:var(--font-mono);font-size:0.84rem;color:var(--text-ink-muted);">No saved events yet. Click "Save Event" on any gathering to bookmark it locally.</div>`;
      return;
    }

    items.forEach((ev) => {
      const going = Boolean(rsvps[ev.id]);
      const total = ev.baseCount + (going ? 1 : 0);
      const row = document.createElement("article");
      row.className = "event-row";
      row.innerHTML = `
        <div class="event-date-stamp">
          <strong>${ev.day}</strong>
          <span>${ev.month} ${ev.year}</span>
        </div>
        <div class="event-info">
          <span class="event-tag">${ev.type}</span>
          <h3>${ev.title}</h3>
          <p class="event-venue">${ev.venue}</p>
          <p class="event-desc">${ev.description}</p>
        </div>
        <div class="event-actions">
          <span class="rsvp-count">${total} interested</span>
          <div class="event-btn-row">
            <button class="rsvp-btn ${going ? "is-going" : ""}" type="button" aria-pressed="${going}">
              ${going ? "✓ Saved" : "Save Event"}
            </button>
            <button class="ics-btn" type="button" title="Download .ics calendar file">.ICS &darr;</button>
          </div>
        </div>
      `;
      row.querySelector(".rsvp-btn").addEventListener("click", () => {
        rsvps[ev.id] = !rsvps[ev.id];
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps)); } catch {}
        renderEvents();
        showToast(rsvps[ev.id] ? `Saved "${ev.title}".` : "Removed from saved events.");
      });
      row.querySelector(".ics-btn").addEventListener("click", () => downloadICS(ev));
      eventList.appendChild(row);
    });
  }
  renderEvents();

  $$("#event-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#event-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      activeEventFilter = chip.dataset.efilter;
      renderEvents();
    });
  });

  /* ---------------- Form Validation ---------------- */
  const joinForm = $("#join-form");
  const formStatus = $("#form-status");
  joinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    formStatus.hidden = true;

    const name = $("#full-name").value.trim();
    const email = $("#email").value.trim();
    const programme = $("#programme").value;
    const school = $("#school").value;
    const interests = $$('input[name="interest"]:checked', joinForm).map((el) => el.value);

    let valid = true;
    const setErr = (id, msg) => {
      document.getElementById(id).textContent = msg;
      if (msg) valid = false;
    };

    setErr("err-name", name.length >= 2 ? "" : "Please enter your full name.");
    setErr("err-email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Please enter a valid email address.");
    setErr("err-programme", programme ? "" : "Please select your programme.");
    setErr("err-school", school ? "" : "Please select your school or centre.");
    if (!valid) return;

    const list = interests.length ? interests.join(", ") : "General inquiry";
    formStatus.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = `Receipt validated locally for ${name} (${programme}, ${school}).`;
    const p = document.createElement("p");
    p.style.margin = "0.4rem 0 0";
    p.textContent = `Selected: ${list}. To submit your membership directly right now, use the official Google Form (forms.gle/joGdgYzSRzpbCAcL7), scan the poster QR codes, or email sfijnuunitofficial@gmail.com.`;
    formStatus.appendChild(strong);
    formStatus.appendChild(p);
    formStatus.hidden = false;
    joinForm.reset();
    showToast("Form validated (local preview mode).");
  });

  /* ---------------- Global Keyboard Controls ---------------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerOpen(false);
      closeModal();
      closeLightbox();
    } else if (!lightboxBackdrop.hidden) {
      if (e.key === "ArrowLeft") openLightbox(lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lightboxIndex + 1);
      if (e.key === "+" || e.key === "=") setLightboxZoom(true);
      if (e.key === "-") setLightboxZoom(false);
    }
  });
})();
