// ============================================================================
// MATS BRIEF — CONCISE ICAO AVIATION ENGLISH STUDY NOTES & QUICK TABLES
// Aligned 1-to-1 with MATS 1st Edition, August 2026 Amendment (Eff. 25-Aug-26)
// ============================================================================

export const MATS_BRIEF_MODULES = [
  {
    id: 'Part 1',
    partLabel: 'Part 1',
    title: 'Introduction, Regulatory Framework & Document Control',
    subtitle: 'Structure, auxiliary verbs, amendment cycle, SWORD portal, and governance.',
    cards: [
      {
        id: 'p1-structure',
        title: 'Scope, Structure & Compliance',
        reference: 'MATS Part 1, 1.2.1–1.2.5',
        summary:
          'MATS establishes standardized operational procedures for all AirNav Indonesia ATS units to deliver safe, orderly, and expeditious air traffic services.',
        bullets: [
          'Organized into 3 Parts: Part 1 (Introduction), Part 2 (Definitions, Terms, Abbreviations & Codes), and Part 3 (Air Traffic Management, Volumes I–V).',
          'Managers/personnel in charge of ATS units must ensure full compliance; local unit SOPs may supplement MATS where operational conditions require.',
          'Page numbering uses a 3-part hyphenated code identifying Part, Section/Volume, and page sequence (Part 1, 1.6).',
        ],
        keywords: ['purpose', 'structure', 'parts', 'compliance', 'sop', 'page numbering'],
      },
      {
        id: 'p1-verbs',
        title: 'Auxiliary Verbs (Binding vs. Optional)',
        reference: 'MATS Part 1, 1.5.1–1.5.2',
        summary:
          'Exact interpretation of regulatory wording across all MATS Parts and Volumes.',
        table: {
          headers: ['Verb', 'Regulatory Meaning', 'Operational Effect'],
          rows: [
            ['shall', 'Mandatory application', 'Synonymous with "must" — binding requirement'],
            ['must', 'Mandatory application', 'Synonymous with "shall" — binding requirement'],
            ['should', 'Recommended application', 'Expected standard; deviations require operational justification'],
            ['may / need to', 'Optional / permissible', 'Permitted at controller or unit discretion'],
            ['will', 'Futurity', 'Statement of future fact — not a requirement for application'],
          ],
        },
        keywords: ['shall', 'must', 'should', 'may', 'need to', 'will', 'mandatory', 'optional'],
      },
      {
        id: 'p1-control',
        title: 'Document Control, Hard Copies & User Duty',
        reference: 'MATS Part 1, 2.2.2–2.2.3 & 2.4.4–2.4.5',
        summary:
          'Every controller shares responsibility for verifying document currency before operational duty.',
        bullets: [
          'Amendments are posted on the AirNav Indonesia website (SWORD), inserted into manuals, and updated in the master copy.',
          'Each MATS amendment must be logged in the Record of Amendments and reflected in the List of Effective Pages (LEP).',
          'Every affected page footer displays the effective date plus the applicable edition and/or amendment number.',
          'The individual user of MATS (2.2.3) is responsible for verifying the currency of the copy in use.',
        ],
        keywords: ['sword', 'record of amendments', 'lep', 'footer', 'effective date', 'hard copy', 'currency'],
      },
      {
        id: 'p1-review',
        title: 'Annual Review & Scheduled Amendment Cycle',
        reference: 'MATS Part 1, 2.3.1–2.3.2 & 2.4.1–2.4.2',
        summary:
          'MATS follows a tri-annual amendment calendar supplemented by urgent operational revisions when safety-critical.',
        bullets: [
          'Regular amendment publication months: April, August, and December (2.4.1).',
          'Urgent/safety-critical changes may be issued outside the regular cycle when immediate implementation is required (2.4.2).',
          'Operational Quality Assurance (OQA) Department conducts the annual review (at least once a year), submitted through EVP Air Navigation Control to Director of Operations (2.3.1).',
          'VP Operational Quality Assurance incorporates approved changes on behalf of EVP Air Navigation Control (2.3.2).',
        ],
        keywords: ['oqa', 'annual review', 'april', 'august', 'december', 'urgent', 'amendment cycle'],
      },
    ],
  },
  {
    id: 'Part 2',
    partLabel: 'Part 2',
    title: 'Definitions, Terms, Abbreviations & Codes',
    subtitle: 'Frequently tested ICAO definitions, commonly confused pairs, and aviation abbreviations.',
    cards: [
      {
        id: 'p2-areas',
        title: 'Aerodrome Surface Areas (Often Confused)',
        reference: 'MATS Part 2, Sec. 1',
        summary:
          'Distinguishing which surface includes aprons is one of the highest-yield exam items.',
        table: {
          headers: ['Term', 'Exact Scope', 'Includes Apron?'],
          rows: [
            ['Manoeuvring area', 'Take-off, landing, and taxiing of aircraft', 'NO (excludes aprons)'],
            ['Movement area', 'Manoeuvring area + apron(s)', 'YES'],
            ['Apron', 'Loading/unloading, fuelling, parking, or maintenance', 'Is the apron itself'],
            ['Stopway', 'Rectangular ground area at end of TORA for stopping an aborted take-off', 'No'],
            ['Clearway (CWY)', 'Defined area under airport authority control for initial climb portion', 'No'],
            ['Threshold', 'Beginning of that portion of the runway usable for landing', 'No'],
          ],
        },
        keywords: ['manoeuvring area', 'movement area', 'apron', 'stopway', 'clearway', 'cwy', 'threshold'],
      },
      {
        id: 'p2-vertical',
        title: 'Altitude & Vertical Reference Terms',
        reference: 'MATS Part 2, Sec. 1',
        summary:
          'Core vertical definitions governing altimetry transitions and terrain protection.',
        table: {
          headers: ['Term', 'Key Definition'],
          rows: [
            ['Transition altitude (TA)', 'Altitude at or below which vertical position is controlled by reference to altitudes (QNH)'],
            ['Transition layer', 'Airspace between transition altitude and transition level (climbing/descending transition)'],
            ['Minimum sector altitude (MSA)', 'Lowest altitude providing at least 300 m (1 000 ft) obstacle clearance within sector'],
            ['MDA / MDH', 'Minimum descent altitude/height in non-precision or circling approach before go-around'],
            ['Clearance limit', 'The point to which an aircraft is granted an ATC clearance'],
          ],
        },
        keywords: ['transition altitude', 'transition layer', 'msa', '1000 ft', '300 m', 'mda', 'clearance limit'],
      },
      {
        id: 'p2-airspace-met',
        title: 'Airspace, Weather & Data Link Definitions',
        reference: 'MATS Part 2, Sec. 1',
        summary:
          'Key distinctions between ATZ/CTA/advisory airspace and D-ATIS vs. D-VOLMET.',
        bullets: [
          'ATZ (Aerodrome Traffic Zone): airspace of defined dimensions established around an aerodrome for protection of aerodrome traffic.',
          'CTA (Control Area): controlled airspace extending upwards from a specified limit above the earth.',
          'Advisory airspace: designated airspace/route where air traffic advisory service is available.',
          'AIRMET: MWO-issued en-route weather affecting low-level aircraft operations not already included in forecasts.',
          'D-ATIS delivers ATIS via data link; D-VOLMET delivers METAR, SPECI, TAF, SIGMET, and special air-reports via data link.',
        ],
        keywords: ['atz', 'cta', 'advisory airspace', 'airmet', 'd-atis', 'd-volmet', 'sigmet'],
      },
      {
        id: 'p2-ops-abbrev',
        title: 'High-Frequency Operations Terms & Abbreviations',
        reference: 'MATS Part 2, Sec. 1 & Sec. 2',
        summary:
          'Essential operational timing, surveillance, safety, and navaid acronyms.',
        table: {
          headers: ['Term / Code', 'Meaning'],
          rows: [
            ['EOBT', 'Estimated Off-Block Time — estimated time aircraft will commence movement associated with departure'],
            ['ADS-C agreement', 'Reporting plan defining required ADS-C data and reporting frequency agreed prior to use'],
            ['ACAS', 'Airborne Collision Avoidance System operating independently of ground-based equipment'],
            ['SMS', 'Safety Management System — systematic approach with org structures, accountabilities, policies, procedures'],
            ['Holding procedure', 'Predetermined manoeuvre keeping aircraft within specified airspace while awaiting clearance'],
            ['ALS / MSSR', 'Approach Lighting System / Monopulse Secondary Surveillance Radar'],
          ],
        },
        keywords: ['eobt', 'ads-c', 'acas', 'sms', 'holding procedure', 'als', 'mssr'],
      },
    ],
  },
  {
    id: 'Vol. I',
    partLabel: 'Part 3 • Vol. I',
    title: 'ATS Safety, Capacity & Flow Management',
    subtitle: 'ATS safety objectives, monitoring, ATC capacity, ATFM liaison, and combined sectors.',
    cards: [
      {
        id: 'v1-safety',
        title: 'ATS Safety Management & Serviceability Reviews',
        reference: 'MATS Part 3 Vol. I, 1.2, 1.4.2.2 & 1.5.2 Note',
        summary:
          'Proactive safety oversight monitors system reliability, availability, and operational incident trends.',
        bullets: [
          'Two core objectives (1.2): (a) consistently meet the established ATS safety level, and (b) implement safety enhancements when necessary.',
          'Serviceability reports (comms, surveillance, safety-significant equipment) are systematically reviewed to detect adverse safety trends (1.4.2.2).',
          'Reliability: probability a system/device performs without failure over a specified period or usage.',
          'Availability: ratio/percentage of time a system operates correctly compared to total time.',
        ],
        keywords: ['sms', 'safety review', 'serviceability', 'reliability', 'availability', 'objectives'],
      },
      {
        id: 'v1-capacity',
        title: 'ATC Capacity Assessment Factors',
        reference: 'MATS Part 3 Vol. I, 2.1.1.1–2.1.3',
        summary:
          'Capacity must reflect workload, airspace complexity, and facility capabilities before traffic reaches saturation.',
        bullets: [
          'Key influencing factors (2.1.1.1): ATS route structure, aircraft navigation accuracy, weather-related factors, and controller workload.',
          'Assessment includes (2.1.2): level and type of ATS provided, plus structural complexity of the control area, sector, or aerodrome.',
          'Declared capacity provides the benchmark for triggering flow measures and sector splits.',
        ],
        keywords: ['capacity', 'workload', 'complexity', 'navigation accuracy', 'route structure', 'weather'],
      },
      {
        id: 'v1-atfm',
        title: 'ATFM Notification & Liaison',
        reference: 'MATS Part 3 Vol. I, 2.2.2, 2.2.4–2.2.6',
        summary:
          'Air Traffic Flow Management balances traffic demand with safe ATC capacity across all flight phases.',
        bullets: [
          'When capacity is constrained, the ATC unit must advise the responsible ATFM unit and other affected ATC units; flight crews and operators should be advised as soon as practicable (2.2.5.2).',
          'Throughout all ATFM phases, responsible units liaise closely with ATC and aircraft operators to ensure an effective and equitable service (2.2.6).',
        ],
        keywords: ['atfm', 'flow management', 'equitable', 'operators', 'advisories'],
      },
      {
        id: 'v1-combined',
        title: 'Combined Sector Activation, Monitoring & Separation',
        reference: 'MATS Part 3 Vol. I, 2.3.4–2.3.7',
        summary:
          'Clear authority and continuous oversight govern combining and splitting operational ATC sectors.',
        table: {
          headers: ['Phase', 'Requirement / Authority', 'Clause'],
          rows: [
            ['Approval', 'Operations Manager approves both activation and deactivation (splitting)', '2.3.4.1.1'],
            ['Continuous Monitoring', 'Monitor traffic volume, traffic complexity, and ATC team workload', '2.3.6.1.1'],
            ['Mandatory Split Triggers', 'Workload/complexity exceeds capacity, safety risk, poor coordination, or operational need', '2.3.5.4.1'],
            ['Reporting', 'Report every activation and deactivation to Indonesia Network Management Center (INMC)', '2.3.7.2.1'],
          ],
        },
        keywords: ['combined sector', 'operations manager', 'inmc', 'monitoring', 'deactivation', 'split'],
      },
    ],
  },
  {
    id: 'Vol. II',
    partLabel: 'Part 3 • Vol. II',
    title: 'ATS General Provisions & Separation',
    subtitle: 'Airspace Classes A–G, ATS objectives, FPL rules, wake categories, and non-surveillance separation.',
    cards: [
      {
        id: 'v2-objectives',
        title: 'Five ICAO ATS Objectives & Unit Allocation',
        reference: 'MATS Part 3 Vol. II, 3.1.1 & 3.1.5.1–3.1.5.2',
        summary:
          'All control units fulfill ICAO Annex 11 objectives within designated Indonesian ACC and APP allocations.',
        bullets: [
          'Five objectives (3.1.1): prevent collisions between aircraft; prevent collisions on manoeuvring area with obstructions; expedite/maintain orderly flow; provide advice/info; notify & assist SAR.',
          'Area Control Service allocation is listed in 3.1.5.1 (not 3.1.1).',
          'Surveillance APP Example (3.1.5.2, Item 9): Sentani Branch Jayapura APP ("Jayapura Radar") covers Jayapura, Biak, Sorong, and Timika CTR/TMA.',
        ],
        keywords: ['annex 11', 'objectives', '3.1.5.1', '3.1.5.2', 'jayapura radar', 'sentani'],
      },
      {
        id: 'v2-airspace',
        title: 'Airspace Classification (Classes A–G)',
        reference: 'MATS Part 3 Vol. II, 3.1.4.3.2',
        summary:
          'Rapid comparison matrix of flight rules, separation provided, service, speed limit, and clearance.',
        table: {
          headers: ['Class', 'Rules', 'Separation Provided', 'Service', 'Speed <10 000 ft', 'ATC Clr'],
          rows: [
            ['A', 'IFR only', 'All aircraft from all', 'ATC', 'N/A', 'Required'],
            ['B', 'IFR & VFR', 'All aircraft from all', 'ATC', 'N/A', 'Required'],
            ['C', 'IFR & VFR', 'IFR–IFR, IFR–VFR, VFR–IFR', 'ATC (+ TI VFR–VFR)', '250 kt', 'Required'],
            ['D', 'IFR & VFR', 'IFR–IFR only (no VFR sep)', 'ATC (IFR) + TI (VFR)', '250 kt', 'Required'],
            ['E', 'IFR & VFR', 'IFR–IFR only (no VFR sep)', 'ATC (IFR) + TI (if prac.)', '250 kt', 'IFR req.'],
            ['F', 'IFR & VFR', 'IFR–IFR as far as prac.', 'Advisory (IFR) + FIS', '250 kt', 'No'],
            ['G', 'IFR & VFR', 'None', 'FIS only', '250 kt', 'No'],
          ],
        },
        keywords: ['class a', 'class b', 'class c', 'class d', 'class e', 'class f', 'class g', '250 kt', 'airspace'],
      },
      {
        id: 'v2-fpl',
        title: 'Flight Plan (FPL) Filing, WBF, SMS & Messages',
        reference: 'MATS Part 3 Vol. II, 3.4.3.4, 3.4.5 & 3.4.6.1',
        summary:
          'Updated August 2026 rules governing FPL timing windows, submission channels, and associated messages.',
        bullets: [
          'Timing window (3.4.3.4 a): submit NOT earlier than 24 hours and NOT later than 120 minutes before EOBT; include DOF in Item 18 for next day or beyond.',
          'Core systems (3.4.5.1): AFTN network and Web-Based Flight Plan (WBF — efpl.airnavindonesia.co.id).',
          'Remote SMS filing (3.4.5.4.1): permitted from remote areas where AFTN and internet facilities are unavailable.',
          'Associated messages DLA, CHG, CNL, DEP, ARR (3.4.6.1) cross-reference Vol. V, 10.4.2.2.3–10.4.2.2.7.',
          'Cancelling IFR flight (3.8.1): pilot explicitly states "CANCELLING MY IFR FLIGHT"; ATC acknowledges with time.',
        ],
        keywords: ['fpl', 'wbf', 'aftn', 'sms', '120 minutes', '24 hours', 'dof', '3.4.5.1', 'cancelling my ifr'],
      },
      {
        id: 'v2-vertical',
        title: 'Vertical Separation Minimum (VSM) & Cruising Levels',
        reference: 'MATS Part 3 Vol. II, 4.3.2 & 4.3.3.8',
        summary:
          'Standard nominal vertical separation minima governing controlled flights below and above FL 290.',
        table: {
          headers: ['Altitude / Airspace Band', 'Minimum Separation', 'Clause'],
          rows: [
            ['Below FL 290', 'Nominal 1 000 ft', '4.3.2 a)'],
            ['FL 290 – FL 410 (RVSM airspace)', 'Nominal 1 000 ft', '4.3.2 b)'],
            ['≥ FL 290 (Non-RVSM) & above FL 410', 'Nominal 2 000 ft', '4.3.2 b)'],
          ],
        },
        bullets: [
          'Clause 4.3.3.8 cross-references MATS Part 3 Vol. V Appendix 10 for the Indonesian tables of cruising levels (replacing the external ICAO Annex 2 Appendix 3 reference).',
        ],
        keywords: ['vsm', 'vertical separation', '1000 ft', '2000 ft', 'rvsm', 'fl290', 'fl410'],
      },
      {
        id: 'v2-long-lat',
        title: 'Lateral, Longitudinal, Mach Number & Protection Area',
        reference: 'MATS Part 3 Vol. II, 4.4.1, 4.4.2, 4.5, 4.6 & 4.7',
        summary:
          'Key procedural (non-surveillance) separation minima and divergence angles.',
        table: {
          headers: ['Method', 'Minimum / Rule', 'Clause'],
          rows: [
            ['VOR diverging tracks', '≥15° divergence and ≥15 NM (28 km) from facility', '4.4.1.2.1.1'],
            ['NDB diverging tracks', '≥30° divergence and ≥15 NM (28 km) from facility', '4.4.1.2.1.1'],
            ['Same-track, same-level (time)', '15 min (reducible to 10 min with frequent nav fixes)', '4.4.2.2.1.1'],
            ['Mach Number Technique (MNT)', '10 min base, −1 min per Mach 0.01 lead (0.01=9, 0.02=8, 0.03=7 min)', '4.4.2.4.3'],
            ['Adjacent holding patterns', 'Applicable vertical separation minimum', '4.5.1'],
            ['Diverging take-offs', '1 min if tracks diverge ≥45° immediately after take-off', '4.6.1'],
            ['Arrival protection area', '45° lines from compulsory waypoint & outermost arrival edge', '4.7.1.3 Note'],
          ],
        },
        keywords: ['vor', 'ndb', '15 deg', '30 deg', '15 min', '10 min', 'mnt', 'mach', '45 deg', 'holding'],
      },
      {
        id: 'v2-wake',
        title: 'Wake Turbulence Categories & Arriving Time Minima',
        reference: 'MATS Part 3 Vol. II, 3.9.1.1 & 4.8.2.1',
        summary:
          'MCTOM weight bands and non-surveillance time-based landing minima behind preceding aircraft.',
        table: {
          headers: ['Preceding Aircraft', 'Following Aircraft', 'Min. Time Spacing'],
          rows: [
            ['SUPER (J)', 'HEAVY (H)', '2 minutes'],
            ['SUPER (J)', 'MEDIUM (M)', '3 minutes'],
            ['SUPER (J)', 'LIGHT (L)', '4 minutes'],
            ['HEAVY (H)', 'MEDIUM (M)', '2 minutes'],
            ['HEAVY (H) or MEDIUM (M)', 'LIGHT (L)', '3 minutes'],
          ],
        },
        bullets: [
          'MEDIUM (M) MCTOM range: >7 000 kg (15 500 lb) and <136 000 kg (300 000 lb) (3.9.1.1 c).',
          'For distance-based ATS surveillance wake minima, see Part 3 Vol. IV, 7.7.3.4.',
        ],
        keywords: ['wake turbulence', 'super', 'heavy', 'medium', 'light', 'mctom', '136000', '7000', '2 min', '3 min', '4 min'],
      },
    ],
  },
  {
    id: 'Vol. III',
    partLabel: 'Part 3 • Vol. III',
    title: 'Aerodrome Control Procedures',
    subtitle: 'Approach sequencing, EAT, landing priority, RRSM, taxi clearances, ground lights & light signals.',
    cards: [
      {
        id: 'v3-iap-eat',
        title: 'Approach Procedures, Sequencing & EAT',
        reference: 'MATS Part 3 Vol. III, 5.5.4.3, 5.5.6.2.2 & 5.5.7.2',
        summary:
          'Safe approach sequencing protects terrain clearance, runway occupancy, and timely delay advisories.',
        bullets: [
          'Never deviate aircraft without operational basis, descend below MSA/SMAC off a valid IAP/clearance, influence pilot approach minima, or alter published IAP logic (5.5.4.3).',
          'Successive approach intervals consider relative speeds, required spacing, wake turbulence separation, and runway occupancy conditions (5.5.6.2.2).',
          'Transmit an Expected Approach Time (EAT) by the most expeditious means whenever holding of 30 minutes or more is anticipated (5.5.7.2).',
        ],
        keywords: ['eat', 'expected approach time', '30 min', 'iap', 'smac', 'runway occupancy', '5.5.6.2.2'],
      },
      {
        id: 'v3-twr-ops',
        title: 'Landing Priority, Taxi Clearances, RRSM & Formations',
        reference: 'MATS Part 3 Vol. III, 6.6.3.1.1.1, 6.7.3.3, 6.10.1 & 6.11.5',
        summary:
          'High-stakes aerodrome rules safeguarding the active runway and manoeuvring area.',
        bullets: [
          'Landing priority #1 (6.7.3.3): aircraft compelled to land due to safety factors (e.g., engine failure, fuel shortage), ahead of hospital/medical and SAR flights.',
          'Before issuing a taxi clearance (6.6.3.1.1.1), verify the exact parking location; include concise routing and explicit runway-crossing clearances if limit lies beyond a runway (6.6.3.1.1.2).',
          'Reduced Runway Separation Minima (RRSM) is STRICTLY PROHIBITED between a departing aircraft and a preceding landing aircraft (6.11.5).',
          'Aircraft within the same formation are exempt from standard inter-aircraft runway separation inside the formation (6.10.1 / 6.11 Note).',
        ],
        keywords: ['priority', 'taxi clearance', 'rrsm', 'runway crossing', 'formation', 'engine failure'],
      },
      {
        id: 'v3-lights-rules',
        title: 'Aeronautical Ground Lights, Stop Bars & Unserviceability',
        reference: 'MATS Part 3 Vol. III, 6.16.2, 6.16.4.2, 6.16.7 & 6.16.8.2',
        summary:
          'Operational lighting thresholds supporting night flights, low visibility, and emergency returns.',
        table: {
          headers: ['Lighting Rule', 'Threshold / Mandate', 'Clause'],
          rows: [
            ['Continuous operation', 'During darkness or sun disc centre >6° below horizon', '6.16.2.1'],
            ['Reactivation readiness', 'Capable of reactivation ≥1 hour before expected arrival', '6.16.2.2'],
            ['Post-take-off lighting', 'Keep 1 runway lighted ≥15 min after take-off (no ATC/non-central)', '6.16.4.2 b)'],
            ['Red Stop Bars', 'Switched ON to stop traffic; switched OFF to proceed', '6.16.7'],
            ['Unserviceability lights', 'Must NOT be switched off while the aerodrome is open', '6.16.8.2'],
          ],
        },
        keywords: ['ground lights', '6 deg', '15 min', '1 hour', 'stop bar', 'unserviceability lights'],
      },
      {
        id: 'v3-light-signals',
        title: 'ATC Light Signals (Fig. 6-2 & Fig. 6-3 — CASR 91.125)',
        reference: 'MATS Part 3 Vol. III, Sec. 6 Fig. 6-2 & Fig. 6-3',
        summary:
          'Visual reference of light-gun signals for aircraft without working radio communications.',
        lightSignals: [
          {
            color: 'green',
            pattern: 'steady',
            label: 'Steady Green',
            inFlight: 'Cleared to land',
            onGround: 'Cleared for take-off',
          },
          {
            color: 'green',
            pattern: 'flash',
            label: 'Green Flashes',
            inFlight: 'Return for landing (clearance to land & taxi will follow)',
            onGround: 'Cleared to taxi',
          },
          {
            color: 'red',
            pattern: 'steady',
            label: 'Steady Red',
            inFlight: 'Give way to other aircraft and continue circling',
            onGround: 'Stop',
          },
          {
            color: 'red',
            pattern: 'flash',
            label: 'Red Flashes',
            inFlight: 'Aerodrome unsafe, do not land',
            onGround: 'Taxi clear of landing area in use',
          },
          {
            color: 'white',
            pattern: 'flash',
            label: 'White Flashes',
            inFlight: 'Land at this aerodrome and proceed to apron',
            onGround: 'Return to starting point on the aerodrome',
          },
          {
            color: 'red-pyro',
            pattern: 'steady',
            label: 'Red Pyrotechnic',
            inFlight: 'Notwithstanding any previous instructions, do not land for the time being',
            onGround: '— (In-flight signal)',
          },
        ],
        keywords: ['light signals', 'fig 6-2', 'fig 6-3', 'steady red', 'red flashes', 'white flashes', 'pyrotechnic', 'green'],
      },
    ],
  },
  {
    id: 'Vol. IV',
    partLabel: 'Part 3 • Vol. IV',
    title: 'ATS Surveillance, FIS & Coordination',
    subtitle: 'SSR codes, surveillance separation, MSAW, Position Discrepancy, Alerting phases & coordination.',
    cards: [
      {
        id: 'v4-ssr-level',
        title: 'Emergency SSR Codes & Mode C Level Verification',
        reference: 'MATS Part 3 Vol. IV, 7.2.6, 7.5.2.1 & 7.5.5.1.1',
        summary:
          'Reserved transponder codes and exact tolerance for pressure-altitude verification.',
        table: {
          headers: ['Item', 'Code / Tolerance', 'Meaning / Rule'],
          rows: [
            ['Code 7500', '7500', 'Unlawful interference (hijack)'],
            ['Code 7600', '7600', 'Loss of air-ground radio communications (RCF)'],
            ['Code 7700', '7700', 'General emergency / distress'],
            ['Level tolerance', '±60 m (±200 ft)', 'Max difference to verify pressure-altitude readout (7.5.5.1.1)'],
          ],
        },
        keywords: ['7500', '7600', '7700', 'ssr', 'transponder', '200 ft', '60 m', 'level verification'],
      },
      {
        id: 'v4-surv-sep',
        title: 'ATS Surveillance Separation, Wake & Vectoring',
        reference: 'MATS Part 3 Vol. IV, 7.7.3.1, 7.7.3.2, 7.7.3.4 & 7.9.3–7.9.5',
        summary:
          'Standard radar/ADS-B/MLAT horizontal separation, reduced final minima, and approach intercept limits.',
        table: {
          headers: ['Scenario', 'Minimum / Condition', 'Clause'],
          rows: [
            ['Standard surveillance sep', '9.3 km (5.0 NM) horizontal (Radar/ADS-B/MLAT)', '7.7.3.1'],
            ['Reduced final (2.5 NM)', 'Avg ROT ≤50 s, update ≤5 s, good braking, no wake distance sep', '7.7.3.2 b)'],
            ['LIGHT behind SUPER', '8 NM distance-based wake minimum', '7.7.3.4'],
            ['LIGHT behind HEAVY', '6 NM distance-based wake minimum', '7.7.3.4'],
            ['MEDIUM behind HEAVY', '5 NM distance-based wake minimum', '7.7.3.4'],
            ['LIGHT behind MEDIUM', '5 NM distance-based wake minimum', '7.7.3.4'],
          ],
        },
        bullets: [
          'Final approach intercept angle: ≤45° before glide path intercept from below (≤30° for independent parallel approaches) (7.9.3.6).',
          'Instruct aircraft vectored to a pilot-interpreted final approach aid to report when established on final track (7.9.4.1).',
          'Vectoring for visual approach requires reported ceiling above minimum vectoring altitude (7.9.5.1).',
        ],
        keywords: ['5 nm', '9.3 km', '2.5 nm', 'rot', '8 nm', '6 nm', '45 deg', '30 deg', 'visual approach', 'established'],
      },
      {
        id: 'v4-msaw-pd',
        title: 'MSAW Safety Net & Position Discrepancy',
        reference: 'MATS Part 3 Vol. IV, 7.13 & 7.14',
        summary:
          'Immediate controller actions when ground safety nets detect terrain conflict or lateral deviation.',
        bullets: [
          'MSAW while being vectored (7.13.3.3 a): instruct immediate climb to applicable safe altitude (and new heading if needed).',
          'MSAW in all other conditions (7.13.3.3 b): inform crew MSAW triggered and instruct them to check altitude immediately.',
          'Route conformance alert (7.14.3.1): lateral deviation ≥3.0 NM — verify position, instruct return to track/amended clearance, assess separation.',
          'Gross Navigation Error (GNE) (7.14.3.2): lateral deviation ≥5.0 NM — immediate separation action, coordinate, and report.',
        ],
        keywords: ['msaw', 'safe altitude', 'position discrepancy', '3.0 nm', '5.0 nm', 'gne', 'gnss'],
      },
      {
        id: 'v4-fis-alert',
        title: 'FIS, Alerting Phases & APP–ACC Coordination',
        reference: 'MATS Part 3 Vol. IV, 8.1.3.2, 8.2.2.4 & 9.1–9.2',
        summary:
          'Weather look-ahead window and the three emergency alerting phase thresholds.',
        table: {
          headers: ['Phase', 'Trigger Summary', 'Clause'],
          rows: [
            ['INCERFA (Uncertainty)', 'No comm/arrival 30 min after scheduled report/ETA', '8.2.2.4 a)'],
            ['ALERFA (Alert)', 'Post-INCERFA fails, >5 min past landing ETA no contact, impaired efficiency, or unlawful interference', '8.2.2.4 b)'],
            ['DETRESFA (Distress)', 'Fuel exhausted/insufficient, post-ALERFA indicates distress, or forced landing likely', '8.2.2.4 c)'],
          ],
        },
        bullets: [
          'SIGMET and AIRMET messages must be transmitted covering route segments up to 2 hours’ flying time ahead (8.1.3.2).',
          'Transfer of control and APP–ACC coordination follow explicit dialogue rules and timely revision updates (9.1.1–9.1.3, 9.2.1).',
        ],
        keywords: ['incerfa', 'alerfa', 'detresfa', '30 min', '5 min', 'sigmet', '2 hours', 'coordination'],
      },
    ],
  },
  {
    id: 'Vol. V',
    partLabel: 'Part 3 • Vol. V',
    title: 'Communications, Contingency & Appendices',
    subtitle: 'ATS messages, AIDC, phraseology, CPDLC, emergencies, FPS (App. 8) & Indonesian Cruising Levels (App. 10).',
    cards: [
      {
        id: 'v5-messages',
        title: 'AFTN Priorities, ATS Movement Messages & AIDC',
        reference: 'MATS Part 3 Vol. V, 10.1.2 & 10.4.2.2–10.4.2.5',
        summary:
          'Priority indicators and standard message triggers for flight plan lifecycle and automated coordination.',
        table: {
          headers: ['Message / Priority', 'Purpose / Trigger', 'Clause'],
          rows: [
            ['SS / DD / FF', 'SS = Distress; DD = Urgency (ALERFA/INCERFA); FF+ = RCF/other', '10.1.2'],
            ['DLA', 'Delay >30 minutes after EOBT for transmitted FPL/RPL', '10.4.2.2.3.1'],
            ['CHG / CNL', 'Modification of FPL items / Cancellation of transmitted FPL', '10.4.2.2.4–5'],
            ['DEP / ARR', 'Actual departure time / Arrival report after landing', '10.4.2.2.6–7'],
            ['AIDC Suite', 'Notify, Coord Initial/Negotiate/Accept/Reject, App Accept/Reject', '10.4.2.5.1'],
          ],
        },
        keywords: ['aftn', 'ss', 'dd', 'ff', 'dla', 'chg', 'cnl', 'dep', 'arr', 'aidc', '30 min'],
      },
      {
        id: 'v5-phrase-dl',
        title: 'Critical Phraseology, ADS-C & CPDLC',
        reference: 'MATS Part 3 Vol. V, 11.2–11.4, 12.4 & 13.2–13.3',
        summary:
          'High-risk wording distinctions preventing readback confusion and data-link errors.',
        bullets: [
          'NON-RVSM flights use "NEGATIVE RVSM" in initial call and readbacks (11.2.4–11.2.5).',
          '"MINIMUM FUEL" (11.3.1.3) notifies ATC that any change to existing clearance may result in landing below final reserve — not an emergency declaration.',
          '"STAND BY" vs. "MONITOR" (11.3.1.4 Note): Monitor means listen on frequency without establishing initial contact.',
          'ADS-C / CPDLC: verify log-on establishment, handle unsupported/rejected messages cleanly via voice fallback (12.4.3, 13.2–13.3).',
          'Paper Flight Progress Strip (App. 8, 8.1.2): serves as operational reminder, planning tool, and operational reference.',
        ],
        keywords: ['negative rvsm', 'minimum fuel', 'stand by', 'monitor', 'ads-c', 'cpdlc', 'fps', 'appendix 8'],
      },
      {
        id: 'v5-contingency',
        title: 'Emergencies, Oceanic Offset & SLOP',
        reference: 'MATS Part 3 Vol. V, 14.1–14.3, 14.7 & 15.5',
        summary:
          'Contingency geometry and rapid mitigation protocols during abnormal or off-track events.',
        bullets: [
          'Unlawful interference check (14.1.3.2): watch for 7500 → 7700 transponder switching or discrete verification without endangering the flight.',
          'Oceanic contingency (14.2.3.2–3): maintain assigned level until on a 9.3 km (5.0 NM) parallel same-direction offset, then descend/climb 500 ft (1 000 ft above FL410).',
          'SLOP (15.5.4 a): offsets to the RIGHT of centreline in 0.1 NM increments up to 3.7 km (2 NM) where route spacing ≥28 km (15 NM), without notifying ATC.',
          'Similar call signs (14.7.6.5): advise crews, confirm readbacks thoroughly, and use full call signs.',
          'RCF (14.3.2–3), volcanic ash (14.8.1), TIBA (14.9), and communicable disease reporting (15.6).',
        ],
        keywords: ['slop', '2 nm', 'right', 'oceanic contingency', '5 nm', '500 ft', '1000 ft', 'rcf', 'tiba', 'volcanic ash'],
      },
      {
        id: 'v5-app10',
        title: 'Appendix 10 — Indonesian Cruising Levels (CASR 91.159 / 91.179)',
        reference: 'MATS Part 3 Vol. V, App. 10 (Tables 10-2 to 10-7)',
        summary:
          'Mandatory rule: FL 200 SHALL NOT be used in Indonesian airspace (10.1.3), and VFR is prohibited at or above FL 290 (10.2.4).',
        table: {
          headers: ['Band / Airspace', 'Track 000°–179° (East)', 'Track 180°–359° (West)'],
          rows: [
            ['Below FL200 (000–089 / 180–269)', 'Odd thousands (3 000…19 000 ft)', 'Even thousands (4 000…18 000 ft)'],
            ['Below FL200 (090–179 / 270–359)', 'Odd + 500 ft (3 500…19 500 ft)', 'Even + 500 ft (4 500…18 500 ft)'],
            ['FL200', 'PROHIBITED — NOT USED', 'PROHIBITED — NOT USED'],
            ['FL210 – FL280', 'FL210, 230, 250, 270 (Odd)', 'FL220, 240, 260, 280 (Even)'],
            ['FL290+ (NON-RVSM, 4 000 ft)', 'FL290, 330, 370, 410, 450, 490', 'FL310, 350, 390, 430, 470, 510'],
            ['FL290–FL410 (RVSM, 2 000 ft)', 'FL290, 310, 330, 350, 370, 390, 410', 'FL300, 320, 340, 360, 380, 400'],
            ['Above FL410 (RVSM, 4 000 ft)', 'FL450, 490, …', 'FL430, 470, …'],
          ],
        },
        keywords: ['appendix 10', 'fl200', 'fl 200', 'fl290', 'vfr', 'rvsm', 'non-rvsm', 'quadrantal', 'fl410', 'fl430', 'fl450'],
      },
    ],
  },
];
