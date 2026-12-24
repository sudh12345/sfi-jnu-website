/* ==========================================================================
   SFI JNU Unit — Movement Broadsheet & Archive Interactivity
   100% Real Official Media · Zero External Dependencies
   ========================================================================== */

(() => {
  "use strict";

  let HERO_DISPATCHES = [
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

  let CAMPAIGNS = [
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

  let GALLERY = [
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

  let PARCHAS = [
    {
      id: "st-56-years",
      date: "1966–2026",
      topic: "Education",
      title: "SFI JNU: 56 Years of Study, Struggle and Sacrifices",
      summary: "Complete historical chronicle — autonomous JNUSU (1971), deprivation points, Emergency resistance, Hostel for All, GSCASH (1999), 2006 MCM survey, and 2019 Fees Must Fall.",
      imageSrc: "assets/banner-march.jpg",
      body: [
        "Spanning 56 years from the JNU Bill (16 Nov 1966) and JNU Act (1969) through the formation of the autonomous JNUSU in 1971 and the historic 2019–20 Fees Must Fall movement, this chronicle documents the struggles that built JNU's inclusive public education model.",
        "Scroll directly to Section 02 — Historical Chronicle (#history) to read all 8 chapters, filter by era, explore the 2006 MCM survey data bars, or copy the full text."
      ],
      externalUrl: "#history",
      externalLabel: "Jump to Full Chronicle ↓"
    },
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

  let EVENTS = [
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

  let HISTORY_CHAPTERS = [
    {
      id: "autonomy",
      num: "01",
      year: "1971",
      eraLabel: "Union Autonomy",
      statValue: "31 AUG 1971",
      statLabel: "Resolution moved in SIS Students' Association GBM; constitution ratified Sept 1971",
      title: "A Union Set Up by Students Themselves",
      paragraphs: [
        "The JNU Students' Union was created by the students themselves, without any intervention by the University administration, which gave it a unique character of autonomy. It was for the first time in the history of the students' movement in India that the students set up their own Union, formulated the Union's constitution through widespread discussions, and forced the administration to recognise it.",
        "SFI played a crucial role in shaping the JNU students' movement from its very beginning. Comrade Prakash Karat of SFI was one of the three students who moved the resolution calling for the formation of a JNU Students' Union, in a GBM of the SIS Students' Association on 31 August 1971. The JNUSU constitution, written by the students themselves, was ratified in September 1971."
      ],
      facts: ["Prakash Karat", "SIS Association GBM", "Student-Drafted Constitution", "Autonomous JNUSU"]
    },
    {
      id: "admissions",
      num: "02",
      year: "1972–99",
      eraLabel: "Admissions & Justice",
      statValue: "20 PTS",
      statLabel: "Max deprivation points under Old Admission Policy; 27% OBC proposed via PAP (1998–99)",
      title: "A Path-Breaking Admission Policy",
      paragraphs: [
        "In 1972–73 itself, the SFI-led JNUSU (with V.C. Koshy as president) advocated an admission policy which would enable students from poorer backgrounds and backward regions to enter JNU. It was the first major struggle led by the SFI-led JNUSU, and it resulted in a path-breaking admission policy being adopted by the university, according to which weightages were given for students from deprived socio-economic backgrounds and those hailing from backward regions. The deprivation point system awarded a maximum of 20 deprivation points based on social, economic, and regional backwardness.",
        "Student-Faculty Committees (SFCs) were also set up with elected students in each centre. During the term of the 1973–74 union led by SFI, the admission procedure was regularised with the students having a say through the SFCs, which would scrutinise the entrance tests and finalise the results. A very important upshot of this admission policy was that the representation of students from the deprived sections was more than the proportions mandated by the Constitution later on.",
        "The alarm of the ruling classes at the increased empowerment of the deprived sections led to the scrapping of the Old Admission Policy in 1983, when there was a brutal police crackdown on student activists in an attempt to break the back of student militancy, and the university was closed down sine die. In 1983, no students were admitted into the University. The OAP was replaced by the New Admission Policy (introduced with effect from 1984), according to which the system of deprivation points was eliminated. The NAP eroded the national character of the University, and the students' movement suffered a serious setback. The infamous 'EC Norms' were introduced to restrict the rights of protest, and were repeatedly invoked in the 1980s to initiate disciplinary action against JNUSU office-bearers. After the sine die was lifted, SFI intensified the struggle on campus, returned to the union, and launched the fight to reinstate deprivation points. The deprivation point system was brought back in 1993–94, though only partially.",
        "The Progressive Admission Policy (PAP) initiative by the SFI-led JNUSU (with Comrade Vijoo Krishnan as president) of 1998–99 was the first attempt by the Union to fully integrate the Mandal Commission recommendations with JNU's admission policy by introducing 27% OBC reservations. The ABVP denigrated PAP by terming it 'paap' (sin), and the reactionary sections led by ABVP joined hands to seek a secret ballot in a UGBM called to decide the fate of the Progressive Admission Policy. While the casteist, reactionary forces managed to stave off this momentous initiative, the larger agenda of the reactionary combine — that of changing the character of the university and the students' movement — could not be fulfilled."
      ],
      facts: ["V.C. Koshy (1972–73)", "Student-Faculty Committees", "1983 Sine Die", "Partial Restoration (1993–94)", "PAP & Vijoo Krishnan (1998–99)"]
    },
    {
      id: "emergency",
      num: "03",
      year: "1975–77",
      eraLabel: "Anti-Emergency Resistance",
      statValue: "69 ARRESTED",
      statLabel: "First police raid on 8 July 1975; Prabir Purkayastha case shortlisted by Shah Commission",
      title: "Struggles for Democracy, and Against Authoritarianism",
      paragraphs: [
        "The Internal Emergency was declared in India on 25 June 1975, and there was a widespread crackdown on democratic rights. There were several police raids in JNU to pick up student activists; 69 students were arrested in the very first raid on 8 July 1975. On 25 September 1975, during a strike call given by the underground JNUSU — which had begun to function as the Resistance — police rushed into JNU in a black Ambassador and kidnapped SFI activist Comrade Prabir Purkayastha, mistaking him for JNUSU President D.P. Tripathi, who was also from SFI. This was among the six incidents shortlisted by the Shah Commission, which later looked into the charges of Emergency excesses. Comrade Prabir had to spend almost a year and a half as a MISA detainee. Comrade D.P. Tripathi was also arrested a few days later, and was only released on 25 January 1977.",
        "The JNUSU acquired such a reputation during this time that despite the police clampdown, the meeting of the University Court, which was to be held in JNU, was shifted to Vigyan Bhavan so that Indira Gandhi, as the Chancellor of the University, would not have to face the protest.",
        "Following the revocation of the Emergency and the defeat of the Congress in 1977, Indira Gandhi still held the post of JNU Chancellor. Hundreds of students under the leadership of Comrade Sitaram Yechury marched from the JNU campus to the residence of Indira Gandhi, began to sloganeer, and forced Indira Gandhi to come out and meet them. Then Comrade Sitaram Yechury read out in the most effective manner the demands of the Students' Union and demanded her resignation as JNU Chancellor. The memorandum was left there, and the very next day she resigned from the post of JNU Chancellor. Every single democratic right denied during the Emergency was restored through a series of struggles launched by the SFI-led JNUSU."
      ],
      facts: ["25 June 1975 Emergency", "Prabir Purkayastha (MISA)", "D.P. Tripathi", "Shah Commission", "Sitaram Yechury March (1977)"]
    },
    {
      id: "hostels",
      num: "04",
      year: "1997–99",
      eraLabel: "Hostel For All",
      statValue: "4 HOSTELS + 1 WING",
      statLabel: "Mahi-Mandavi, Lohit, Chandrabhaga, Yamuna & new Tapti wing won after 14-day strike",
      title: "Struggles for Hostels",
      paragraphs: [
        "Just like today, there was a big hostel crisis in JNU during the second half of the 1990s. The SFI-led Union in 1997–98 led a powerful struggle which secured the provision of alternative accommodation outside the campus to students who did not have hostel rooms. The administration was forced to provide rented accommodation in Mahipalpur and to provide transportation facilities to the campus.",
        "The struggle, however, did not stop there. The permanent solution to the hostel crisis, after all, is to build more hostels. The protracted struggles launched by the SFI-led JNUSU of 1998–99 under the leadership of Comrade Vijoo Krishnan culminated in a massive agitation during which, after 14 days of indefinite hunger strike, 63 students were arrested and 14 students — including three office-bearers of the JNUSU — were illegally detained in Tihar Jail for three days.",
        "There was massive outrage at this authoritarian response of the administration, and all sections of the JNU community rose in unison against the administration, which was forced to back down and accept the demands of the students. Temporary accommodation was provided at Mahanadi Hostel, and four new hostels — Mahi-Mandavi, Lohit, Chandrabhaga, and Yamuna — apart from one more wing to Tapti Hostel, came up as a result of this historic struggle. As SFI has been pointing out consistently, alternative accommodation to students without hostels is very much a feasible option, and the Union must take up the demand with due seriousness and sincerity."
      ],
      facts: ["Mahipalpur Accommodation (1997–98)", "14-Day Hunger Strike", "63 Arrested · 14 in Tihar", "Mahanadi Temporary Hostel"]
    },
    {
      id: "secularism",
      num: "05",
      year: "2000–01",
      eraLabel: "Anti-Communal Defence",
      statValue: "29 APR 2000",
      statLabel: "Bahri Commission & X Plan saffronisation attempts defeated by SFI-led JNUSU",
      title: "Firm Resistance Against Communalism",
      paragraphs: [
        "The communal-fascist forces which gained strength in the country during the 1990s and the early 2000s were resisted on campus by SFI-led Unions. Attempts to saffronise education, reflected in moves like the proposal to introduce courses such as 'Human Consciousness' as part of the X Plan Proposals in 2001, were defeated by the movement led by the SFI-led Union.",
        "There was even an attempt by the RSS to target JNU and the SFI-led JNUSU as a den of 'ISI agents'. There was an incident of violence during an Indo-Pak Mushaira held in JNU on 29 April 2000, where three drunken disruptors (one of whom brandished a revolver) were beaten up, only to later reveal that two of them were Army officers. The Sangh Parivar then demanded that 'ISI activities' in JNU be investigated, and the 'Bahri Commission of Enquiry' was set up in response to this absurd demand. Such targeting, however, was defeated by the steadfast resistance of the students' movement led by the SFI-led JNUSU."
      ],
      facts: ["Indo-Pak Mushaira (29 Apr 2000)", "Bahri Commission Defeated", "X Plan Proposals (2001)"]
    },
    {
      id: "gscash",
      num: "06",
      year: "1996–99",
      eraLabel: "Gender Justice",
      statValue: "8 MAR 1999",
      statLabel: "GSCASH established following months of student agitation & state convention",
      title: "Struggles for Gender Justice",
      paragraphs: [
        "The struggle for an institution to deal with cases of sexual harassment took off in JNU in 1996–97, as the ABVP winning a majority in the JNUSU Council that year had led to a steep rise in instances of violence and sexual harassment on campus. The entire gender-sensitive, secular, and democratic-minded student community rallied behind the SFI-led JNUSU in protests and a protracted fight for justice, and the Vishaka judgement of the Supreme Court in 1997 bolstered the struggle.",
        "On the eve of International Women's Day in 1998, on behalf of the JNUSU, a state-level convention (inaugurated by Capt. Lakshmi Sehgal) was held, where the Union presented a students' draft for a Committee Against Sexual Harassment. After discussions and agitations that lasted for many months, the GSCASH was set up on March 8, 1999. Attempts by the ABVP to rewrite the history of GSCASH by claiming it as a result of their struggle also need to be thoroughly exposed."
      ],
      facts: ["Vishaka Judgement (1997)", "Capt. Lakshmi Sehgal (1998)", "GSCASH Established (8 Mar 1999)"]
    },
    {
      id: "scholarships",
      num: "07",
      year: "2006",
      eraLabel: "MCM Scholarships",
      statValue: "9 DAYS",
      statLabel: "Indefinite hunger strike backed by campus-wide financial hardship survey",
      title: "Struggles for Scholarships",
      paragraphs: [
        "The Merit-Cum-Means (MCM) scholarships were increased in JNU as a result of an agitation in 2006. The famous MCM agitation of 2006 was envisaged and led by the JNUSU office-bearers from SFI. In the face of stiff opposition from the administration — which claimed that the students of JNU were all well-off — the office-bearers from SFI conducted a campus-wide survey among students to conclusively prove the need for enhancing financial assistance.",
        "The survey showed that 59% of students faced financial problems, 65% of research scholars faced financial constraints, and 75% of SC/ST/VH/PH students faced financial problems. The agitation found massive support among students, who rallied behind the JNUSU office-bearers from SFI through university strikes, mass protest letters, massive demonstrations, relay hunger strikes, and finally an indefinite hunger strike that lasted for nine days. Following the agitation, the administration was forced to enhance the MCM scholarship amount."
      ],
      survey: [
        { label: "SC / ST / VH / PH students facing financial hardship", pct: 75 },
        { label: "Research scholars facing financial constraints", pct: 65 },
        { label: "All students facing financial problems", pct: 59 }
      ],
      facts: ["Campus-Wide Survey (2006)", "Relay & Indefinite Strike", "MCM Amount Enhanced"]
    },
    {
      id: "fees",
      num: "08",
      year: "2019–20",
      eraLabel: "Fees Must Fall",
      statValue: "3+ MONTHS",
      statLabel: "Largest movement in JNU's history; Delhi High Court stayed proposed fee hike",
      title: "Historic 2019 Fee Hike Movement",
      paragraphs: [
        "On 3rd October 2019, the JNU administration issued a circular proposing a new Inter Hall Administration Manual (IHA Manual) to govern the JNU hostels. The IHA proposed a revised fee structure with massive hikes, along with a dress code for women students, curfew timings, and many such regressive guidelines. SFI-led JNUSU, with Comrade Aishe Ghosh as President, launched the Fees Must Fall movement against the then Vice Chancellor Jagdish Kumar Mamidala and the Modi government that stood against JNU's affordable and accessible public education model.",
        "Within two weeks of the release of the new IHA manual, the whole JNU campus was charged up against these anti-student policies. Spanning more than three months, this movement became the largest student movement in the history of JNU, with students assembling on calls of gheraos and marches while facing immense brutality at the hands of ABVP goons and Delhi Police alike. JNUSU called for a University Strike across all schools of JNU. As the Vice Chancellor refused to engage in dialogue with the elected Students' Union, JNUSU marched to Vasant Kunj where the JNU convocation was taking place in the presence of the then Education Minister Ramesh Pokhriyal. Breaking four layers of barricades on the way, thousands of students gheraoed the venue, where police unleashed lathi charges and water cannons, leaving many students with broken limbs.",
        "Again on 18th November, JNUSU gave a call for a Parliament March. In response, the police detained all four office-bearers of JNUSU; despite that, thousands of students reached the Jor Bagh area and police unleashed brutal force on them. Following this historic march, MHRD announced a partial rollback of the fee hike for below-poverty-line households, though this did not change much. During the movement, ABVP acted against the student community, attempting to divide students and resorting to violence to weaken resolve. We must not forget the night of 5th January 2020, when goons of ABVP, aided by the RSS-backed administration, entered JNU campus and attacked students and faculty. JNUSU President Comrade Aishe Ghosh was severely injured on her forehead and rushed to the emergency ward.",
        "After this months-long movement, the Delhi High Court stayed the proposed fee hike. JNU stood united against the attack on the very idea of JNU as a model for the country in public education. Withstanding all the brutality of police and ABVP goons, the students were able to win all their demands."
      ],
      facts: ["IHA Manual (3 Oct 2019)", "Aishe Ghosh (President)", "4 Barricades Broken", "Parliament March (18 Nov)", "5 Jan 2020 Attack", "Delhi HC Stay"]
    }
  ];

  let CHARTER_CONTENT = {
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

  /* ---------------- 56 Years Historical Chronicle ---------------- */
  const historyTimeline = $("#history-timeline");
  const historyCount = $("#history-count");
  const copyChronicleBtn = $("#copy-chronicle-btn");

  function buildSurveyHTML(survey) {
    if (!survey?.length) return "";
    const rows = survey.map((item) => `
      <div class="survey-row">
        <div class="survey-row-meta">
          <span>${item.label}</span>
          <strong>${item.pct}%</strong>
        </div>
        <div class="survey-track" role="img" aria-label="${item.label}: ${item.pct} percent">
          <div class="survey-fill" data-bar-pct="${item.pct}" style="width:${item.pct}%"></div>
        </div>
      </div>
    `).join("");
    return `
      <div class="survey-panel">
        <div class="survey-panel-head">
          <span>2006 SFI-JNUSU Campus-Wide Financial Survey</span>
          <span>Basis for MCM Agitation</span>
        </div>
        ${rows}
      </div>
    `;
  }

  function animateSurveyBars() {
    if (prefersReduced) return;
    const bars = $$(".survey-fill", historyTimeline);
    bars.forEach((bar) => {
      const target = bar.dataset.barPct;
      bar.style.width = "0%";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bar.style.width = `${target}%`;
        });
      });
    });
  }

  function renderHistory(era = "all") {
    if (!historyTimeline) return;
    const items = era === "all"
      ? HISTORY_CHAPTERS
      : HISTORY_CHAPTERS.filter((ch) => ch.id === era);

    historyTimeline.innerHTML = "";
    if (historyCount) {
      historyCount.textContent = era === "all"
        ? `Showing all ${items.length} historical chapters (1971–2020)`
        : `Showing Chapter ${items[0].num} of ${HISTORY_CHAPTERS.length} · ${items[0].year}`;
    }

    items.forEach((ch) => {
      const article = document.createElement("article");
      article.className = "chronicle-card";
      article.id = `history-${ch.id}`;

      const paragraphsHTML = ch.paragraphs.map((p) => `<p>${p}</p>`).join("");
      const factsHTML = ch.facts.map((f) => `<span class="chronicle-fact">${f}</span>`).join("");

      article.innerHTML = `
        <aside class="chronicle-aside">
          <div>
            <span class="chronicle-chapter-num">Chapter ${ch.num} / 0${HISTORY_CHAPTERS.length}</span>
            <p class="chronicle-year">${ch.year}</p>
            <span class="chronicle-era-tag">${ch.eraLabel}</span>
          </div>
          <div class="chronicle-stat-box">
            <strong>${ch.statValue}</strong>
            <span>${ch.statLabel}</span>
          </div>
        </aside>
        <div class="chronicle-body">
          <h3>${ch.title}</h3>
          ${paragraphsHTML}
          ${buildSurveyHTML(ch.survey)}
          <div class="chronicle-highlights">${factsHTML}</div>
          <div class="chronicle-card-footer">
            <span class="mono" style="font-size:0.68rem;letter-spacing:0.08em;text-transform:uppercase;color:var(--text-ink-faint);">SFI JNU Chronicle &middot; ${ch.year}</span>
            <button class="btn btn-outline-dark btn-sm copy-chapter-btn" type="button">Copy Chapter &#10697;</button>
          </div>
        </div>
      `;

      article.querySelector(".copy-chapter-btn").addEventListener("click", () => {
        const text = `${ch.title} (${ch.year})\n\n${ch.paragraphs.join("\n\n")}`;
        copyText(text, `Chapter ${ch.num} copied.`);
      });

      historyTimeline.appendChild(article);
    });

    if (era === "scholarships") animateSurveyBars();
  }

  renderHistory();

  if (historyTimeline && !prefersReduced && "IntersectionObserver" in window) {
    const surveyObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateSurveyBars();
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    const surveyTarget = $("#history-scholarships");
    if (surveyTarget) surveyObs.observe(surveyTarget);
  }

  $$("#history-filters .era-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#history-filters .era-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      renderHistory(chip.dataset.era);
    });
  });

  if (copyChronicleBtn) {
    copyChronicleBtn.addEventListener("click", () => {
      const fullText = [
        "SFI JNU: 56 YEARS OF STUDY, STRUGGLE AND SACRIFICES",
        "",
        ...HISTORY_CHAPTERS.map((ch) => `## ${ch.num}. ${ch.title} (${ch.year})\n\n${ch.paragraphs.join("\n\n")}`)
      ].join("\n\n");
      copyText(fullText, "Full 56-year chronicle copied.");
    });
  }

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
      const empty = document.createElement("div");
      empty.className = "gallery-empty";
      empty.style.columnSpan = "all";
      empty.textContent = `No official plates match "${q}". Clear your search or switch category.`;
      galleryGrid.appendChild(empty);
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
        if (p.imageSrc && p.id !== "st-56-years") {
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
          if (p.externalUrl.startsWith("#")) {
            actions.push({
              label: p.externalLabel || "Jump to Section ↓",
              className: "btn btn-outline-dark",
              onClick: () => {
                closeModal();
                document.querySelector(p.externalUrl)?.scrollIntoView({ behavior: "smooth" });
              }
            });
          } else {
            actions.push({
              label: p.externalLabel || "Open Source ↗",
              className: "btn btn-outline-dark",
              href: p.externalUrl
            });
          }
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

  /* ---------------- Backend Client Helpers ---------------- */
  const CLIENT_ID_KEY = "sfi_jnu_client_id_v1";
  let apiAvailable = false;

  function getClientId() {
    try {
      let cid = localStorage.getItem(CLIENT_ID_KEY);
      if (cid && /^[a-zA-Z0-9_-]{8,128}$/.test(cid)) return cid;
      if (window.crypto?.randomUUID) {
        cid = `c_${window.crypto.randomUUID().replace(/-/g, "")}`;
      } else {
        cid = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
      }
      localStorage.setItem(CLIENT_ID_KEY, cid);
      return cid;
    } catch {
      return `c_${Date.now().toString(36)}_temp`;
    }
  }
  const clientId = getClientId();

  /* ---------------- Campus Dispatch Calendar + .ics Export ---------------- */
  const STORAGE_KEY = "sfi_jnu_rsvps_v2";
  let rsvps = {};
  try { rsvps = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { rsvps = {}; }
  let activeEventFilter = "all";

  function downloadICS(ev) {
    if (apiAvailable) {
      const a = document.createElement("a");
      a.href = `/api/events/${encodeURIComponent(ev.id)}/ics`;
      a.download = `${ev.id}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast(`Downloaded ${ev.id}.ics`);
      return;
    }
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
      eventList.innerHTML = `<div style="padding:2.5rem 0;font-family:var(--font-mono);font-size:0.84rem;color:var(--text-ink-muted);">No saved events yet. Click "Save Event" on any gathering to bookmark it.</div>`;
      return;
    }

    items.forEach((ev) => {
      const going = Boolean(rsvps[ev.id]);
      const total = typeof ev.totalCount === "number" ? ev.totalCount : ev.baseCount + (going ? 1 : 0);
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
      const rsvpBtn = row.querySelector(".rsvp-btn");
      rsvpBtn.addEventListener("click", async () => {
        if (apiAvailable) {
          rsvpBtn.disabled = true;
          try {
            const res = await fetch(`/api/events/${encodeURIComponent(ev.id)}/rsvp`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ client_id: clientId, action: "toggle" })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            rsvps[ev.id] = Boolean(data.saved);
            ev.saved = Boolean(data.saved);
            ev.rsvpCount = data.rsvpCount;
            ev.totalCount = data.totalCount;
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps)); } catch {}
            renderEvents();
            showToast(data.saved ? `Saved "${ev.title}" (${data.totalCount} interested).` : "Removed from saved events.");
            return;
          } catch {
            rsvpBtn.disabled = false;
            showToast("Could not reach backend — saved locally instead.");
          }
        }
        rsvps[ev.id] = !rsvps[ev.id];
        if (typeof ev.totalCount === "number") {
          ev.totalCount += rsvps[ev.id] ? 1 : -1;
        }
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

  /* ---------------- Form Validation & Submission ---------------- */
  const joinForm = $("#join-form");
  const formStatus = $("#form-status");
  const submitBtn = joinForm.querySelector('button[type="submit"]');
  joinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formStatus.hidden = true;

    const name = $("#full-name").value.trim();
    const email = $("#email").value.trim();
    const programme = $("#programme").value;
    const school = $("#school").value;
    const message = ($("#message")?.value || "").trim();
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

    if (apiAvailable) {
      const origLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting…";
      try {
        const res = await fetch("/api/memberships", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: name,
            email,
            programme,
            school,
            interests,
            message
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const detail = Array.isArray(data.detail)
            ? data.detail.map((d) => d.msg).join(" ")
            : (data.detail || "Submission failed. Please check your details.");
          throw new Error(detail);
        }

        formStatus.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = `Submitted! Reference ID: ${data.refCode}`;
        const p = document.createElement("p");
        p.style.margin = "0.4rem 0 0";
        p.textContent = `Saved for ${name} (${programme}, ${school}) · Interests: ${list}. You can also complete the official Google Form (forms.gle/joGdgYzSRzpbCAcL7) or email sfijnuunitofficial@gmail.com.`;
        formStatus.appendChild(strong);
        formStatus.appendChild(p);
        formStatus.hidden = false;
        joinForm.reset();
        showToast(`Membership interest saved (${data.refCode}).`);
        return;
      } catch (err) {
        formStatus.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = "Could not save submission.";
        const p = document.createElement("p");
        p.style.margin = "0.4rem 0 0";
        p.textContent = err?.message || "Please try again or use the official Google Form.";
        formStatus.appendChild(strong);
        formStatus.appendChild(p);
        formStatus.hidden = false;
        showToast("Submission failed.");
        return;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origLabel;
      }
    }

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

  /* ---------------- Hydrate Live Content from Local Backend ---------------- */
  async function bootstrapFromBackend() {
    try {
      const res = await fetch(`/api/bootstrap?client_id=${encodeURIComponent(clientId)}`, {
        headers: { Accept: "application/json" }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !Array.isArray(data.events)) return;

      apiAvailable = true;
      if (data.dispatches?.length) HERO_DISPATCHES = data.dispatches;
      if (data.campaigns?.length) CAMPAIGNS = data.campaigns;
      if (data.gallery?.length) GALLERY = data.gallery;
      if (data.parchas?.length) PARCHAS = data.parchas;
      if (data.events?.length) {
        EVENTS = data.events;
        rsvps = {};
        EVENTS.forEach((ev) => {
          if (ev.saved) rsvps[ev.id] = true;
        });
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps)); } catch {}
      }
      if (data.history?.length) HISTORY_CHAPTERS = data.history;
      if (data.charter) CHARTER_CONTENT = data.charter;

      // Update dynamic gallery counts in chips & CTA
      const allChip = $('#gallery-filters .filter-chip[data-gfilter="all"]');
      if (allChip) allChip.textContent = `All (${GALLERY.length})`;

      const activeCampaign = $("#campaign-filters .filter-chip.is-active")?.dataset.filter || "all";
      const activeParcha = $("#pamphlet-filters .filter-chip.is-active")?.dataset.pfilter || "all";
      const activeEra = $("#history-filters .era-chip.is-active")?.dataset.era || "all";

      renderCampaigns(activeCampaign);
      renderGallery();
      renderParchas(activeParcha);
      renderEvents();
      renderHistory(activeEra);
      setSlide(activeSlide);
    } catch {
      // Static hosting fallback: silently continue with built-in data
    }
  }
  bootstrapFromBackend();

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
