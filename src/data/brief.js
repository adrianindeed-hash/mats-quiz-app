// ============================================================================
// MATS BRIEF — COMPREHENSIVE ICAO AVIATION ENGLISH ATC HANDBOOK & TABLES
// Aligned 1-to-1 with MATS 1st Edition, August 2026 Amendment (Eff. 25-Aug-26)
// 73 cards across 7 modules with TWR / APP / ACC unit relevance metadata
// ============================================================================

export const MATS_BRIEF_MODULES = [
  {
    id: 'Part 1',
    partLabel: 'Part 1',
    title: 'Introduction, Regulatory Framework & Document Control',
    subtitle: 'Structure, legal basis, auxiliary verbs, numbering, amendment cycle, SWORD portal & governance.',
    cards: [
      {
        id: 'p1-structure',
        title: 'Scope, Structure & Compliance',
        reference: 'MATS Part 1, 1.2.1–1.2.5',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'MATS establishes standardized operational procedures for all AirNav Indonesia ATS units to deliver safe, orderly, and expeditious air traffic services.',
        bullets: [
          'Organized into 3 Parts: Part 1 (Introduction), Part 2 (Definitions, Terms, Abbreviations & Codes), and Part 3 (Air Traffic Management, Volumes I–V).',
          'Managers/personnel in charge of ATS units must ensure full compliance; local unit SOPs may supplement MATS where operational conditions require.',
          'All personnel performing ATS duties are expected to apply MATS consistently across aerodrome, approach, and area control operations.',
        ],
        keywords: ['purpose', 'structure', 'parts', 'compliance', 'sop', 'scope'],
      },
      {
        id: 'p1-legal',
        title: 'Legal Basis & Regulatory Hierarchy',
        reference: 'MATS Part 1, 1.4.1',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'MATS implements national Indonesian aviation law and harmonizes AirNav Indonesia procedures with ICAO Standards and Recommended Practices.',
        bullets: [
          'Statutory mandate derives from Law of the Republic of Indonesia No. 1 of 2009 on Aviation, Article 272(1).',
          'Operational alignment references Civil Aviation Safety Regulations (CASR), including CASR Part 170 (Air Traffic Rules) and CASR Part 91 (General Operating and Flight Rules).',
          'Where national rules or AIP Indonesia publish differences from ICAO Annexes/PANS, AirNav Indonesia ATS units apply the approved Indonesian requirement.',
        ],
        keywords: ['legal', 'law 1 2009', 'article 272', 'casr 170', 'casr 91', 'regulatory', 'hierarchy'],
      },
      {
        id: 'p1-verbs',
        title: 'Auxiliary Verbs (Binding vs. Optional)',
        reference: 'MATS Part 1, 1.5.1–1.5.2',
        units: ['TWR', 'APP', 'ACC'],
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
        id: 'p1-numbering',
        title: 'Page Numbering, Paragraph Hierarchy & Cross-Referencing',
        reference: 'MATS Part 1, 1.6–1.9',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Consistent addressing scheme allowing rapid look-up and unambiguous clause citation during briefings and audits.',
        table: {
          headers: ['Element', 'Format / Location', 'Example'],
          rows: [
            ['Page number (footer)', 'Part – Section – Page (restarts at 1 each Section; dividers unnumbered)', '3-1-2 = Part 3, Sec. 1, p. 2'],
            ['Page header', 'Top-left shows Part; top-right shows Section', 'Part 3 | Section 5'],
            ['Paragraph levels', '8 descending levels; levels 1–7 numbered, level 8 unnumbered', '1.1 → 1.1.1 → 1.1.1.1'],
            ['Method of reference', 'Part, Section, topic, and paragraph number', 'Part 3 Section 5, 5.6.2'],
          ],
        },
        keywords: ['page numbering', '3-1-2', 'header', 'footer', 'paragraph', '8 levels', 'reference'],
      },
      {
        id: 'p1-control',
        title: 'Document Control, Hard Copies & User Duty',
        reference: 'MATS Part 1, 2.2.2–2.2.3 & 2.4.4–2.4.5',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Every controller shares responsibility for verifying document currency before operational duty.',
        bullets: [
          'Amendments are posted on the AirNav Indonesia website (SWORD), inserted into manuals, and updated in the master copy.',
          'Each MATS amendment must be logged in the Record of Amendments and reflected in the List of Effective Pages (LEP).',
          'Every affected page footer displays the effective date plus the applicable edition and/or amendment number.',
          'The individual user of MATS (2.2.3) is responsible for verifying the currency of the copy in use.',
        ],
        keywords: ['record of amendments', 'lep', 'footer', 'effective date', 'hard copy', 'currency', 'user duty'],
      },
      {
        id: 'p1-review',
        title: 'Annual Review & Scheduled Amendment Cycle',
        reference: 'MATS Part 1, 2.3.1–2.3.2 & 2.4.1–2.4.2',
        units: ['TWR', 'APP', 'ACC'],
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
      {
        id: 'p1-revisions',
        title: 'Revision Marking, New Editions & Effective Dates',
        reference: 'MATS Part 1, 2.5–2.7',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Visual markers and edition-replacement rules ensure controllers immediately identify newly amended procedures.',
        bullets: [
          'Revision marking (2.5): new or changed text is indicated by a bold vertical line (change bar) on the outside edge of the page.',
          'New edition triggers (2.6.1): (a) significant ICAO Annex/PANS or CASR changes requiring comprehensive updates; (b) more than 20 minor amendments accumulated in one edition; or (c) scheduled every 2 years.',
          'Effective date (2.7.1): displayed in the footer; new editions carry one uniform date across all pages, while new instructions take effect on the amendment publication date.',
        ],
        keywords: ['change bar', 'revision marking', 'new edition', '20 minor amendments', '2 years', 'effective date'],
      },
      {
        id: 'p1-sword-enquiries',
        title: 'SWORD Electronic Portal & Official Enquiries',
        reference: 'MATS Part 1, 2.8.1–2.8.3 & 2.9.2',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'The electronic master copy on AirNav Indonesia’s controlled document portal is the single authoritative edition.',
        bullets: [
          'Electronic Master Copy is managed under Standard Now Online on Record and Document (SWORD) at https://sword.airnavindonesia.co.id.',
          'Custodian unit: Standard and Security Division; the electronic copy is the sole controlled copy (printed copies are uncontrolled references unless verified).',
          'Official enquiries or proposed amendments are addressed to EVP of Air Navigation Control, Jl. Ir H. Juanda No. 1, Tangerang, Banten 15121.',
        ],
        keywords: ['sword', 'portal', 'electronic master copy', 'standard and security', 'evp', 'enquiries', 'tangerang'],
      },
    ],
  },
  {
    id: 'Part 2',
    partLabel: 'Part 2',
    title: 'Definitions, Terms, Abbreviations & Codes',
    subtitle: 'ICAO definitions, surface areas, flight rules, AFTN designators, ATS message codes & units of measurement.',
    cards: [
      {
        id: 'p2-areas',
        title: 'Aerodrome Surface Areas (Often Confused)',
        reference: 'MATS Part 2, Sec. 1',
        units: ['TWR', 'APP'],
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
        units: ['TWR', 'APP', 'ACC'],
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
        units: ['TWR', 'APP', 'ACC'],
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
        id: 'p2-flight-rules',
        title: 'Flight Rules, Meteorological Conditions & Traffic Terms',
        reference: 'MATS Part 2, Sec. 1',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Foundational distinctions between controlled/advisory flights, VMC/IMC, Special VFR, and traffic categories.',
        table: {
          headers: ['Term', 'Operational Definition'],
          rows: [
            ['Controlled flight', 'Any flight subject to an air traffic control clearance'],
            ['VMC / IMC', 'Visual vs. Instrument Meteorological Conditions relative to specified visibility and cloud minima'],
            ['Special VFR flight', 'VFR flight cleared by ATC to operate in a control zone under conditions below VMC'],
            ['Formation flight', 'More than one aircraft which navigate and report as a single aircraft by prior arrangement'],
            ['Essential traffic', 'Controlled traffic to which separation applies but is not (yet) separated by prescribed minimum'],
            ['Essential local traffic', 'Any aircraft, vehicle, or personnel on/near manoeuvring area or in vicinity posing a hazard'],
          ],
        },
        keywords: ['controlled flight', 'vmc', 'imc', 'special vfr', 'formation', 'essential traffic', 'local traffic'],
      },
      {
        id: 'p2-surveillance-terms',
        title: 'Surveillance, PBN & Data-Link Definitions',
        reference: 'MATS Part 2, Sec. 1',
        units: ['APP', 'ACC'],
        summary:
          'Modern CNS/ATM terminology used in radar/ADS-B separation, performance-based navigation, and CPDLC operations.',
        table: {
          headers: ['Term / Acronym', 'Definition'],
          rows: [
            ['ADS-B', 'Aircraft automatically transmits position, identity, and extra data via broadcast data link'],
            ['ADS-C', 'Contract-based automatic position/event reporting between aircraft and ATS unit'],
            ['MLAT', 'Multilateration — time-difference-of-arrival positioning using ground receiver stations'],
            ['PSR / SSR', 'Primary (skin-paint, non-cooperative) vs. Secondary (transponder-cooperative) radar'],
            ['CPDLC', 'Controller-Pilot Data Link Communications for non-voice ATC clearances and requests'],
            ['RNP / RNAV', 'Performance-based navigation; RNP adds onboard performance monitoring and alerting'],
            ['RCP / RSP', 'Required Communication Performance / Required Surveillance Performance specs (e.g., RCP 240)'],
            ['RVSM', 'Reduced Vertical Separation Minimum of 1 000 ft between FL 290 and FL 410 inclusive'],
          ],
        },
        keywords: ['ads-b', 'ads-c', 'mlat', 'psr', 'ssr', 'cpdlc', 'rnp', 'rnav', 'rcp', 'rsp', 'rvsm'],
      },
      {
        id: 'p2-ops-abbrev',
        title: 'High-Frequency Operations Terms & Abbreviations',
        reference: 'MATS Part 2, Sec. 1 & Sec. 2',
        units: ['TWR', 'APP', 'ACC'],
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
      {
        id: 'p2-aftn-designators',
        title: 'AFTN Unit & Organization Designators',
        reference: 'MATS Part 2, 2.1',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Standard three-letter suffixes combined with a 4-letter ICAO location indicator (e.g., WIIIZRZX) to address ATS messages.',
        table: {
          headers: ['Code', 'Designated Unit / Authority', 'Code', 'Designated Unit / Authority'],
          rows: [
            ['ZTZ', 'Aerodrome Control Tower (TWR)', 'YOY', 'Aeronautical Information Service (AIS)'],
            ['ZAZ', 'Approach Control Office (APP)', 'YFY', 'Aeronautical Fixed Station'],
            ['ZRZ', 'Area Control Centre (ACC)', 'YSY', 'Aeronautical Station'],
            ['ZQZ', 'FIC / ACC (IFR flights)', 'YLY', 'Aircraft Accident Investigation Authority'],
            ['ZFZ', 'FIC / ACC (VFR flights)', 'ZYZ', 'Aerodrome Security'],
            ['ZDZ', 'ATFM Unit', 'YDY', 'Authority Supervising Aerodrome'],
            ['ZPZ', 'ATS Reporting Office (ARO)', 'ZSZ', 'SARSAT Centre'],
            ['ZGZ*', 'ATC in general (*use specific unit)', 'AOK / ZZZ', 'Aircraft Aviation Services / Aircraft in Flight'],
          ],
        },
        keywords: ['aftn', 'ztz', 'zaz', 'zrz', 'zqz', 'zfz', 'zdz', 'zpz', 'zgz', 'yoy', 'yfy', 'ysy', 'yly', 'zyz', 'ydy', 'zsz', 'aok', 'zzz'],
      },
      {
        id: 'p2-msg-designators',
        title: 'ATS Message Type Designators (All 16 Codes)',
        reference: 'MATS Part 2, 2.2',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Complete reference of standard 3-letter ATS message identifiers used across AFTN, AMHS, and inter-unit coordination.',
        table: {
          headers: ['Code', 'Message Type', 'Code', 'Message Type'],
          rows: [
            ['ALR', 'Alerting', 'CPL', 'Current Flight Plan'],
            ['RCF', 'Radio Communication Failure', 'EST', 'Estimate'],
            ['FPL', 'Filed Flight Plan', 'CDN', 'Coordination'],
            ['CHG', 'Modification', 'ACP', 'Acceptance'],
            ['CNL', 'Flight Plan Cancellation', 'LAM', 'Logical Acknowledgement'],
            ['DLA', 'Delay', 'RQP', 'Request Flight Plan'],
            ['DEP', 'Departure', 'RQS', 'Request Supplementary Flight Plan'],
            ['ARR', 'Arrival', 'SPL', 'Supplementary Flight Plan'],
          ],
        },
        keywords: ['alr', 'rcf', 'fpl', 'chg', 'cnl', 'dla', 'dep', 'arr', 'cpl', 'est', 'cdn', 'acp', 'lam', 'rqp', 'rqs', 'spl'],
      },
      {
        id: 'p2-units',
        title: 'Standard Units of Measurement',
        reference: 'MATS Part 2, 4.1',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Mandatory ICAO Annex 5 operational units applied in Indonesian ATS communications and publications.',
        table: {
          headers: ['Parameter', 'Unit', 'Parameter', 'Unit'],
          rows: [
            ['Navigation distance', 'NM (nautical miles)', 'Landing / take-off wind dir.', '°M (degrees magnetic)'],
            ['Runway length / RVR / short dist.', 'm (metres)', 'Other wind direction', '°T (degrees true)'],
            ['Altitude, elevation, height', 'ft (feet)', 'Visibility', 'm or km'],
            ['Horizontal speed / wind speed', 'kt (knots)', 'Altimeter / pressure', 'hPa (hectopascals)'],
            ['Vertical speed', 'ft/min', 'Temperature / mass / time', '°C / t or kg / UTC 24h'],
          ],
        },
        keywords: ['units', 'nm', 'metres', 'feet', 'knots', 'ft/min', 'magnetic', 'true', 'hpa', 'rvr', 'utc'],
      },
    ],
  },
  {
    id: 'Vol. I',
    partLabel: 'Part 3 • Vol. I',
    title: 'ATS Safety, Capacity & Flow Management',
    subtitle: 'SMS reviews, mandatory SRA triggers, capacity factors, ATFM phases, Indonesian FMPs & combined sectors.',
    cards: [
      {
        id: 'v1-safety',
        title: 'ATS Safety Management & Serviceability Reviews',
        reference: 'MATS Part 3 Vol. I, 1.2, 1.4.2.2 & 1.5.2 Note',
        units: ['TWR', 'APP', 'ACC'],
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
        id: 'v1-sms-framework',
        title: 'Safety Review Scope & Operational Pillars',
        reference: 'MATS Part 3 Vol. I, 1.3–1.5',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Regular ATS safety reviews evaluate compliance, technical integrity, and changing operating environments before hazards escalate.',
        table: {
          headers: ['Review Pillar', 'Typical Focus Areas'],
          rows: [
            ['Regulatory & compliance', 'Alignment with CASR, MATS amendments, unit SOPs, and ICAO SARPs'],
            ['Operational & technical', 'Incident/AIRPROX trends, separation infringements, equipment reliability, staffing & workload'],
            ['Environmental & local', 'Weather extremes, volcanic activity, aerodrome layout changes, and local obstacle updates'],
          ],
        },
        keywords: ['safety review', 'regulatory', 'operational', 'technical', 'environmental', '1.5.2'],
      },
      {
        id: 'v1-sra',
        title: 'Mandatory Safety Risk Assessment (SRA) Triggers',
        reference: 'MATS Part 3 Vol. I, 1.6.1.1',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'A formal safety assessment must be completed before introducing significant airspace, procedural, or technical changes.',
        bullets: [
          'Application of a reduced separation minimum within an airspace or at an aerodrome.',
          'Introduction of new operational procedures (e.g., new STAR/SID, parallel runway ops, or PBN transitions).',
          'Reorganization of the ATS route structure or re-sectorization of a control area/sector.',
          'Physical runway, taxiway, or manoeuvring area configuration changes.',
          'Implementation of new CNS/ATM, automation, or safety-significant ground systems.',
        ],
        keywords: ['sra', 'safety risk assessment', 'reduced separation', 're-sectorization', 'route reorganization', 'cns'],
      },
      {
        id: 'v1-monitoring',
        title: 'Post-Change Safety Monitoring & Remedial Action',
        reference: 'MATS Part 3 Vol. I, 1.4 & 1.7',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Safety assurance continues after implementation to verify assumed safety levels hold in live traffic.',
        bullets: [
          'Track operational errors, airspace deviations, level busts, runway incursions, and readback-hearback lapses systematically.',
          'Monitor transition periods after procedural or equipment changes to detect unintended workload spikes.',
          'Document hazard mitigation measures, assign accountable owners, and verify effectiveness through follow-up reviews and audits.',
        ],
        keywords: ['safety monitoring', 'level bust', 'runway incursion', 'mitigation', 'post-implementation', 'audit'],
      },
      {
        id: 'v1-capacity',
        title: 'ATC Capacity Assessment Factors',
        reference: 'MATS Part 3 Vol. I, 2.1.1.1–2.1.3',
        units: ['APP', 'ACC'],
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
        units: ['APP', 'ACC'],
        summary:
          'Air Traffic Flow Management balances traffic demand with safe ATC capacity across all flight phases.',
        bullets: [
          'When capacity is constrained, the ATC unit must advise the responsible ATFM unit and other affected ATC units; flight crews and operators should be advised as soon as practicable (2.2.5.2).',
          'Throughout all ATFM phases, responsible units liaise closely with ATC and aircraft operators to ensure an effective and equitable service (2.2.6).',
        ],
        keywords: ['atfm', 'flow management', 'equitable', 'operators', 'advisories'],
      },
      {
        id: 'v1-atfm-phases',
        title: 'ATFM Three Phases & Indonesian FMPs',
        reference: 'MATS Part 3 Vol. I, 2.2.1.3 & 2.2.2',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Structured demand-capacity balancing runs from seasonal planning down to real-time tactical adjustments.',
        table: {
          headers: ['ATFM Phase', 'Time Horizon', 'Primary Focus'],
          rows: [
            ['Strategic', '> 1 day prior (typically 2–6 months)', 'Seasonal schedules, major airspace projects, route & capacity planning'],
            ['Pre-tactical', 'Day before operation', 'Refining daily plan, weather/military impacts, slot/GDP preparation'],
            ['Tactical', 'Day of operation (real time)', 'Live CTOT/ground delay, rerouting, holding & sector load balancing'],
          ],
        },
        bullets: [
          'Flow Management Positions (FMPs) operate within both Jakarta FIR and Ujung Pandang FIR (2.2.1.3) in coordination with INMC.',
        ],
        keywords: ['strategic', 'pre-tactical', 'tactical', 'fmp', 'jakarta fir', 'ujung pandang fir', 'inmc'],
      },
      {
        id: 'v1-combined',
        title: 'Combined Sector Activation, Monitoring & Separation',
        reference: 'MATS Part 3 Vol. I, 2.3.4–2.3.7',
        units: ['APP', 'ACC'],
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
    subtitle: 'Airspace Classes A–G, transfer criteria, FPL, readbacks, speed/altimetry, position reports, AIREP & procedural separation.',
    cards: [
      {
        id: 'v2-objectives',
        title: 'Five ICAO ATS Objectives & Unit Allocation',
        reference: 'MATS Part 3 Vol. II, 3.1.1 & 3.1.5.1–3.1.5.2',
        units: ['TWR', 'APP', 'ACC'],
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
        units: ['TWR', 'APP', 'ACC'],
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
        id: 'v2-transfer-app-twr',
        title: 'Transfer of Control Criteria: APP to TWR',
        reference: 'MATS Part 3 Vol. II, 3.3.2.1.1',
        units: ['TWR', 'APP'],
        summary:
          'Clear handover boundaries prevent responsibility gaps for arriving aircraft entering the aerodrome traffic circuit.',
        bullets: [
          'Arriving aircraft in the vicinity of the aerodrome when it is considered approach and landing will be completed in visual reference to the ground, or in uninterrupted VMC.',
          'At a prescribed point or level specified in Letters of Agreement (LoA) or local ATS unit instructions/SOP.',
          'When the aircraft has landed, unless an earlier transfer point has been established and coordinated.',
        ],
        keywords: ['transfer of control', 'app to twr', '3.3.2.1.1', 'loa', 'visual reference', 'landed'],
      },
      {
        id: 'v2-fpl',
        title: 'Flight Plan (FPL) Filing, WBF, SMS & Messages',
        reference: 'MATS Part 3 Vol. II, 3.4.3.4, 3.4.5, 3.4.6.1 & 3.8.1',
        units: ['TWR', 'APP', 'ACC'],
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
        id: 'v2-readback',
        title: 'Mandatory Voice Readback Items',
        reference: 'MATS Part 3 Vol. II, 3.5.7.5.1',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Safety-critical clearance elements that flight crews must read back verbatim and controllers must actively listen and verify.',
        bullets: [
          'ATC route clearances (full clearance incl. SID/route/clearance limit).',
          'Clearances and instructions to enter, land on, take off from, hold short of, cross, taxi, or backtrack on any runway.',
          'Runway-in-use, altimeter settings (QNH/QFE), SSR codes, level instructions, heading and speed instructions, and transition level.',
          'Hearback rule: controllers must listen carefully and immediately correct any readback error or omission before proceeding.',
        ],
        keywords: ['readback', 'hearback', 'route clearance', 'runway-in-use', 'qnh', 'ssr code', 'transition level', 'backtrack'],
      },
      {
        id: 'v2-speed-ctrl',
        title: 'Horizontal Speed Control Rules',
        reference: 'MATS Part 3 Vol. II, 3.6.1.2–3.6.1.6',
        units: ['APP', 'ACC'],
        summary:
          'Standardized IAS and Mach increments keep longitudinal spacing predictable without overloading cockpit performance.',
        table: {
          headers: ['Band / Rule', 'Standard Requirement', 'Clause'],
          rows: [
            ['≥ FL 250 (7 600 m)', 'Express speed adjustments in multiples of 0.01 Mach', '3.6.1.6'],
            ['< FL 250 (7 600 m)', 'Express speed adjustments in multiples of 20 km/h (10 kt) IAS', '3.6.1.6'],
            ['Holding patterns', 'Speed control prohibited when entering or flying in a holding pattern', '3.6.1.3'],
            ['Duration', 'Remains in effect until explicitly cancelled or amended by ATC', '3.6.1.2'],
          ],
        },
        keywords: ['speed control', 'fl250', '0.01 mach', '10 kt', 'ias', 'holding', '3.6.1.6'],
      },
      {
        id: 'v2-vert-speed',
        title: 'Vertical Speed Control & Rate Adjustments',
        reference: 'MATS Part 3 Vol. II, 3.7.1.1',
        units: ['APP', 'ACC'],
        summary:
          'Temporary climb/descent rate instructions manage vertical closure while avoiding excessive aircraft configuration changes.',
        bullets: [
          'Applied to maintain vertical separation between two climbing aircraft or two descending aircraft.',
          'Instruct aircraft to expedite or adjust rate of climb/descent ("1 500 ft/min or greater" / "1 000 ft/min or less") only within known aircraft performance.',
          'Avoid issuing frequent climb/descent rate changes; advise crew promptly once the restriction is no longer required.',
        ],
        keywords: ['vertical speed', 'rate of climb', 'rate of descent', '3.7.1.1', 'expedite'],
      },
      {
        id: 'v2-altimetry',
        title: 'Altimeter Setting & Transition Layer Rules',
        reference: 'MATS Part 3 Vol. II, 3.10.1.1–3.10.1.2',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Unified pressure-datum rules prevent vertical reference mismatches between climbing, cruising, and descending traffic.',
        table: {
          headers: ['Flight Phase / Reference', 'Vertical Datum Used'],
          rows: [
            ['At or below Transition Altitude (TA)', 'Altitude (local QNH)'],
            ['At or above Transition Level (TL)', 'Flight Level (1 013.2 hPa)'],
            ['Climbing through Transition Layer', 'Expressed as Flight Level (FL)'],
            ['Descending through Transition Layer', 'Expressed as Altitude (ft)'],
            ['QNH rounding rule', 'Rounded DOWN to the nearest lower whole hectopascal (hPa)'],
          ],
        },
        keywords: ['altimeter', 'qnh', 'transition altitude', 'transition level', 'transition layer', 'rounded down', 'hpa'],
      },
      {
        id: 'v2-pos-reports',
        title: 'Voice Position Reports & Initial Call Items',
        reference: 'MATS Part 3 Vol. II, 3.11.2.1',
        units: ['APP', 'ACC'],
        summary:
          'Six mandatory elements reported over compulsory points in non-surveillance environments, plus initial frequency call rules.',
        bullets: [
          'Mandatory voice position report items (a–f): (1) Aircraft identification, (2) Position, (3) Time (UTC), (4) Flight level or altitude (including passing and cleared level if not level), (5) Next position and time over, (6) Ensuing significant point.',
          'Initial contact after transfer/channel change: include level (and passing/cleared level if climbing/descending) and any assigned speed/heading restriction.',
        ],
        keywords: ['position report', 'compulsory reporting', '3.11.2.1', 'initial call', 'ensuing significant point'],
      },
      {
        id: 'v2-ai-rep',
        title: 'Special Air-Reports (AIREP Special Triggers)',
        reference: 'MATS Part 3 Vol. II, 3.12.3.1',
        units: ['APP', 'ACC'],
        summary:
          'Hazardous meteorological and runway-condition phenomena requiring prompt pilot reporting and ATS dissemination.',
        bullets: [
          'Moderate or severe turbulence; moderate or severe icing; severe mountain wave.',
          'Thunderstorms without hail that are obscured, embedded, widespread, or in squall lines; thunderstorms WITH hail.',
          'Heavy duststorm or heavy sandstorm; volcanic ash cloud; pre-eruption volcanic activity or volcanic eruption.',
          'Runway braking action encountered that is not as good as reported.',
        ],
        keywords: ['airep', 'special air-report', 'turbulence', 'icing', 'mountain wave', 'thunderstorm', 'hail', 'volcanic ash', 'braking action'],
      },
      {
        id: 'v2-vertical',
        title: 'Vertical Separation Minimum (VSM) & Cruising Levels',
        reference: 'MATS Part 3 Vol. II, 4.3.2 & 4.3.3.8',
        units: ['APP', 'ACC'],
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
        units: ['APP', 'ACC'],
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
        id: 'v2-dme-track-defs',
        title: 'Track Angular Definitions, DME/GNSS Minima & Minima Reduction',
        reference: 'MATS Part 3 Vol. II, 4.4.2.1.5, 4.4.2.3.3.1, 4.10.1.1 & 4.11.1',
        units: ['APP', 'ACC'],
        summary:
          'Angular track classification, distance-based procedural longitudinal separation, and conditions for essential traffic or reduced minima.',
        table: {
          headers: ['Item', 'Exact Definition / Minimum', 'Clause'],
          rows: [
            ['Same track', 'Angular difference < 45° or > 315° (overlapping protected airspace)', '4.4.2.1.5 a)'],
            ['Reciprocal tracks', 'Angular difference 135° to 225°', '4.4.2.1.5'],
            ['Crossing tracks', 'Angular differences other than same or reciprocal', '4.4.2.1.5'],
            ['DME/GNSS same-track', '37 km (20 NM); reducible to 19 km (10 NM) if lead ≥37 km/h (20 kt) faster', '4.4.2.3.3.1'],
          ],
        },
        bullets: [
          'DME/GNSS prerequisites: both aircraft use same on-track DME, collocated DME/waypoint, or same GNSS waypoint, with direct VHF voice and frequent simultaneous distance checks.',
          'Essential traffic info (4.10.1.1) must be passed when controlled flights are less than prescribed separation; reducing separation minima (4.11.1) requires an SRA plus prior airspace-user consultation.',
        ],
        keywords: ['same track', 'reciprocal', 'crossing', '45', '135', '225', 'dme', 'gnss', '20 nm', '10 nm', 'essential traffic', '4.11.1'],
      },
      {
        id: 'v2-wake',
        title: 'Wake Turbulence Categories & Arriving Time Minima',
        reference: 'MATS Part 3 Vol. II, 3.9.1.1 & 4.8.2.1',
        units: ['TWR', 'APP', 'ACC'],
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
    subtitle: 'Vicinity rules, parallel ops, TWR positions 1–6, RRSM matrix, LVO/SVFR, Hot Spots, lighting & light signals.',
    cards: [
      {
        id: 'v3-vicinity',
        title: 'Vicinity Reduction & Essential Local Traffic',
        reference: 'MATS Part 3 Vol. III, 5.1 & 5.2.1',
        units: ['TWR', 'APP'],
        summary:
          'Conditions permitting reduced visual separation near an aerodrome and timely warning of local manoeuvring-area hazards.',
        bullets: [
          'Reduced minima in the vicinity of an aerodrome (5.1) apply only when: (a) adequate separation is maintained while each aircraft is continuously visible to the aerodrome controller; (b) each aircraft is continuously visible to pilots of other aircraft concerned and pilots report they can maintain their own separation; or (c) succeeding aircraft reports preceding aircraft in sight and is instructed to follow.',
          'Essential local traffic (5.2.1) — any aircraft, vehicle, or personnel on/near the manoeuvring area or in the traffic circuit creating a hazard — must be issued in time for pilots to take action.',
        ],
        keywords: ['vicinity', '5.1', '5.2.1', 'own separation', 'continuously visible', 'essential local traffic'],
      },
      {
        id: 'v3-iap-eat',
        title: 'Approach Procedures, Sequencing & EAT',
        reference: 'MATS Part 3 Vol. III, 5.5.4.3, 5.5.6.2.2 & 5.5.7.2',
        units: ['TWR', 'APP'],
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
        id: 'v3-parallel-dep',
        title: 'Independent Parallel Departures',
        reference: 'MATS Part 3 Vol. III, 5.7.2.2',
        units: ['TWR', 'APP'],
        summary:
          'Minimum runway spacing and immediate divergence requirements enabling simultaneous IFR take-offs from parallel runways.',
        bullets: [
          'Minimum runway centreline spacing: 760 m (2 500 ft).',
          'Nominal departure tracks must diverge by at least 15° immediately after take-off — OR 10° when both aircraft fly RNAV/RNP departures and the turn starts within 2.0 NM.',
          'Surveillance identification must be established within 1.0 NM from the end of the runway used for take-off.',
        ],
        keywords: ['parallel departures', '760 m', '2500 ft', '15 deg', '10 deg', 'rnav', '1.0 nm', '5.7.2.2'],
      },
      {
        id: 'v3-parallel-app',
        title: 'Independent Parallel Approaches (NTZ / NOZ & Missed Approach)',
        reference: 'MATS Part 3 Vol. III, 5.7.3.2.1 & Table 5-1',
        units: ['APP'],
        summary:
          'Precision/APV alignment, No-Transgression Zone (NTZ) monitoring, and diverging missed approach design for simultaneous arrivals.',
        bullets: [
          'Runway centreline spacing and surveillance update/accuracy criteria must satisfy Table 5-1 (plus Fig. 5-1 geometry defining Normal Operating Zone [NOZ] and No-Transgression Zone [NTZ]).',
          'Instrument approach procedures must be precision approaches or approved RNP APCH / RNP AR APCH APV procedures with completed safety risk assessment.',
          'Nominal tracks of missed approach procedures must diverge by at least 30°; obstacle survey and evaluation must cover adjacent areas.',
          'Approach intercept angles during vectoring for independent parallel approaches must not exceed 30° (Vol. IV, 7.9.3.6).',
        ],
        keywords: ['parallel approaches', 'ntz', 'noz', '30 deg', 'missed approach', 'table 5-1', '5.7.3.2.1', 'rnp ar'],
      },
      {
        id: 'v3-positions',
        title: 'Aerodrome Control Positions 1–6 (Fig. 6-1)',
        reference: 'MATS Part 3 Vol. III, 6.6.2',
        units: ['TWR'],
        summary:
          'Standardized six-position call sequence where aerodrome controllers typically issue clearances, instructions, and aerodrome info.',
        table: {
          headers: ['Position', 'Typical Aircraft Phase', 'Typical TWR Action'],
          rows: [
            ['Position 1', 'Initiating taxi for departure', 'Taxi instructions, runway-in-use, wind, QNH, time & traffic'],
            ['Position 2', 'Holding point / run-up area', 'Pre-departure hold/line-up or conditional instructions'],
            ['Position 3', 'On runway prior to take-off', 'Take-off clearance (or line-up clearance verification)'],
            ['Position 4', 'Inbound / final approach', 'Landing clearance & surface wind/runway condition'],
            ['Position 5', 'After landing rollout', 'Taxi-to-apron clearance and crossing instructions'],
            ['Position 6', 'Approaching apron / stand', 'Parking stand / bay information (if applicable)'],
          ],
        },
        keywords: ['position 1', 'position 2', 'position 3', 'position 4', 'position 5', 'position 6', '6.6.2', 'twr positions'],
      },
      {
        id: 'v3-twr-ops',
        title: 'Landing Priority, Taxi Clearances, RRSM & Formations',
        reference: 'MATS Part 3 Vol. III, 6.6.3.1.1.1, 6.7.3.3, 6.10.1 & 6.11.5',
        units: ['TWR'],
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
        id: 'v3-rrsm',
        title: 'Reduced Runway Separation Minima (RRSM) Matrix',
        reference: 'MATS Part 3 Vol. III, 6.11.3–6.11.7',
        units: ['TWR'],
        summary:
          'Daylight-only reduced runway distances for eligible light/propeller aircraft on dry, contaminant-free runways.',
        table: {
          headers: ['Succeeding Landing', 'Preceding Aircraft', 'Min. Distance Past Threshold'],
          rows: [
            ['Category 1', 'Category 1 or 2 (in motion, no backtrack, or airborne)', '600 m'],
            ['Category 2', 'Category 1 or 2 (in motion, no backtrack, or airborne)', '1 500 m'],
            ['Any Category (1, 2, or 3)', 'Category 3 (in motion, no backtrack, or airborne)', '2 400 m'],
          ],
        },
        bullets: [
          'Categories (6.11.4): Cat 1 = single-engine prop ≤2 000 kg; Cat 2 = single-engine prop >2 000 & <7 000 kg or twin-engine prop <7 000 kg; Cat 3 = all other aircraft.',
          'Prerequisites (6.11.3 & 6.11.6): daylight only (30 min after sunrise to 30 min before sunset), visibility ≥5 km, ceiling ≥300 m (1 000 ft), tailwind ≤5 kt, and NO slush, snow, or water contaminants.',
          'Prohibited (6.11.5): RRSM SHALL NOT apply between a departing aircraft and a preceding landing aircraft.',
        ],
        keywords: ['rrsm', '600 m', '1500 m', '2400 m', 'cat 1', 'cat 2', 'cat 3', 'daylight', '5 km', 'tailwind'],
      },
      {
        id: 'v3-lvo-svfr',
        title: 'LVO, Suspension of VFR & Special VFR',
        reference: 'MATS Part 3 Vol. III, 6.13, 6.14 & 6.15.1.1–6.15.1.3',
        units: ['TWR', 'APP'],
        summary:
          'Controls safeguarding operations when visibility deteriorates below normal visual or VMC thresholds.',
        bullets: [
          'Low Visibility Operations (LVO, 6.13): activates stricter surface movement safeguards, red stop bars, and spacing protections during CAT II/III or low-visibility conditions.',
          'Suspension of VFR (6.14): may be initiated by APP/ACC, TWR, or AirNav Indonesia whenever safety requires due to weather, emergencies, or runway conditions.',
          'Special VFR (6.15.1.1–6.15.1.3): requests handled individually; separation required between ALL IFR and Special VFR flights (and between Special VFR flights when prescribed); minimum ground visibility 1 500 m.',
        ],
        keywords: ['lvo', 'suspension of vfr', 'special vfr', 'svfr', '1500 m', '6.15.1.3', '6.13', '6.14'],
      },
      {
        id: 'v3-hotspots',
        title: 'Hot Spots Designation & Runway Incursion Prevention',
        reference: 'MATS Part 3 Vol. III, 6.17',
        units: ['TWR'],
        summary:
          'High-risk taxiway/runway intersections charted explicitly to sharpen both pilot and controller vigilance.',
        bullets: [
          'Hot Spots are locations on the movement area with a history or potential risk of collision or runway incursion, highlighted for heightened attention.',
          'Published Hot Spots are depicted on the Aerodrome/Heliport Chart — ICAO in AIP Indonesia.',
          'TWR mitigation: use unambiguous taxi routing, explicit hold-short/crossing clearances, active stop bars, and verify exact readbacks before vehicles or aircraft approach the area.',
        ],
        keywords: ['hot spot', '6.17', 'runway incursion', 'aerodrome chart', 'icao', 'hold short'],
      },
      {
        id: 'v3-lights-rules',
        title: 'Aeronautical Ground Lights, Stop Bars & Unserviceability',
        reference: 'MATS Part 3 Vol. III, 6.16.2, 6.16.4.2, 6.16.7 & 6.16.8.2',
        units: ['TWR'],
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
        units: ['TWR'],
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
    subtitle: 'SSR codes, identification, vectoring, non-VHF RNP, failures, TWR monitor, MSAW, Position Discrepancy, Alerting & coordination.',
    cards: [
      {
        id: 'v4-ssr-level',
        title: 'Emergency SSR Codes & Mode C Level Verification',
        reference: 'MATS Part 3 Vol. IV, 7.2.6, 7.5.2.1 & 7.5.5.1.1',
        units: ['TWR', 'APP', 'ACC'],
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
        id: 'v4-ident',
        title: 'ATS Surveillance Identification Procedures',
        reference: 'MATS Part 3 Vol. IV, 7.6.2.2–7.6.2.4',
        units: ['APP', 'ACC'],
        summary:
          'Approved cooperative (ADS-B / SSR / MLAT) and non-cooperative (PSR) identification methods before applying surveillance separation.',
        table: {
          headers: ['Sensor', 'Approved Identification Methods', 'Clause'],
          rows: [
            ['ADS-B', 'Direct callsign label recognition, transfer of ident, or "TRANSMIT ADS-B IDENT"', '7.6.2.2'],
            ['SSR / MLAT', 'Code recognition (discrete), callsign label, IDENT pulse, or transfer of ident', '7.6.2.3'],
            ['PSR', 'Correlate departing aircraft within 2 km (1 NM) of RWY end, position report correlation, or observed turn manoeuvre', '7.6.2.4.1'],
          ],
        },
        bullets: [
          'Caution (7.6.2.4.2): a single direction-finding (DF) bearing alone is NOT sufficient to establish PSR identification.',
        ],
        keywords: ['identification', 'ads-b ident', 'ssr', 'mlat', 'psr', '1 nm', '2 km', 'df bearing', '7.6.2.2'],
      },
      {
        id: 'v4-transfer-pos',
        title: 'Transfer of Ident, Position Info & Vectoring Limits',
        reference: 'MATS Part 3 Vol. IV, 7.6.3, 7.6.4.2 & 7.6.5.1',
        units: ['APP', 'ACC'],
        summary:
          'Rules ensuring safe continuous tracking during handoffs and protecting controlled airspace boundaries during radar vectoring.',
        bullets: [
          'Transfer of identification (7.6.3) uses automated label handoff, direct pointing/reference to position symbol, or discrete SSR code / bearing & distance from a common point.',
          'Position information (7.6.4.2) is expressed as a well-known geographical position, bearing/distance from a significant point, track/distance from a navaid, or distance from touchdown.',
          'Vectoring buffer (7.6.5.1): keep aircraft at least 2.5 NM (or half applicable separation minimum) inside sector/airspace boundary unless coordinated.',
          'Do NOT vector an IFR flight into uncontrolled airspace except in emergency, severe weather avoidance, or specific pilot request.',
        ],
        keywords: ['transfer of ident', 'position info', 'vectoring', '2.5 nm', 'boundary', 'uncontrolled airspace'],
      },
      {
        id: 'v4-surv-sep',
        title: 'ATS Surveillance Separation, Wake & Vectoring',
        reference: 'MATS Part 3 Vol. IV, 7.7.3.1, 7.7.3.2, 7.7.3.4 & 7.9.3–7.9.5',
        units: ['APP', 'ACC'],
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
        id: 'v4-no-vhf-toc',
        title: 'Non-VHF RNP Surveillance Minima & Transfer of Control',
        reference: 'MATS Part 3 Vol. IV, 7.7.4 & 7.7.5',
        units: ['ACC'],
        summary:
          'Distinguishes en-route surveillance separation without direct VHF voice (7.7.4) from seamless radar transfer of control (7.7.5).',
        bullets: [
          'No direct VHF voice (7.7.4.1): positioning via ATS surveillance may be applied when RNP 4 or RNP 2 navigation performance is prescribed and RCP/intervention-time criteria (e.g., RCP 240) are satisfied.',
          'Transfer of control (7.7.5): effect uninterrupted surveillance handoffs between adjacent sectors using correlated labels, agreed transfer levels/tracks, and prior acceptance criteria (silent handoff where authorized by LoA).',
          'If transferring to a procedural sector (7.7.2.2), establish procedural separation BEFORE leaving surveillance coverage or sector boundary.',
        ],
        keywords: ['7.7.4', '7.7.5', 'rnp 4', 'rnp 2', 'rcp 240', 'no vhf', 'transfer of control', 'silent handoff'],
      },
      {
        id: 'v4-failures',
        title: 'Surveillance, GNSS/RAIM & Ground Radio Failures',
        reference: 'MATS Part 3 Vol. IV, 7.8.4–7.8.6',
        units: ['APP', 'ACC'],
        summary:
          'Immediate transition actions when surveillance sensors, satellite navigation, or ground radio links fail.',
        bullets: [
          'ATS surveillance failure (7.8.4): immediately establish procedural separation; as an emergency temporary measure, half the applicable vertical separation minimum may be applied while sorting levels.',
          'GNSS / RAIM degradation (7.8.5): inform affected crews promptly, revert to conventional navaids or alternate separation where required, and avoid relying on degraded ADS-B/GNSS position quality.',
          'Ground radio failure (7.8.6): shift to standby/adjacent frequencies, broadcast instructions via alternate stations, and maintain separation assuming standard RCF tracks.',
        ],
        keywords: ['surveillance failure', 'half vertical', 'gnss', 'raim', 'ground radio failure', '7.8.4', '7.8.5', '7.8.6'],
      },
      {
        id: 'v4-radar-app',
        title: 'Surveillance Radar Approaches (SRA & PAR)',
        reference: 'MATS Part 3 Vol. IV, 7.9.6',
        units: ['TWR', 'APP'],
        summary:
          'High-workload final approach guidance rules protecting dedicated controller focus on azimuth/elevation advisories.',
        bullets: [
          'Conducted by a dedicated controller responsible solely for the surveillance approach phase once established on final.',
          'SRA provides azimuth guidance plus periodic distance-to-touchdown and advisory recommended altitudes/heights; PAR adds precision glide-path elevation guidance.',
          'Issue landing clearance (or obtain it from TWR) and confirm missed approach procedure before reaching the termination point.',
        ],
        keywords: ['sra', 'par', 'radar approach', '7.9.6', 'dedicated controller', 'advisory altitude'],
      },
      {
        id: 'v4-twr-monitor',
        title: 'ATS Surveillance Monitor in Aerodrome Control (TWR)',
        reference: 'MATS Part 3 Vol. IV, 7.10 & 7.11',
        units: ['TWR'],
        summary:
          'Strict operational distinction between a supplementary TWR Surveillance Monitor (7.10) and full TWR Surveillance Service (7.11).',
        bullets: [
          'Clearances SHALL NOT be based on data displayed by an ATS Surveillance Monitor (7.10.2.1).',
          'All separation, sequencing, and traffic management must rely on visual observation and procedural control (7.10.2.2).',
          'Monitor SHALL NOT be used to verify aircraft positions on the manoeuvring area or for ground movement control (7.10.2.3).',
          'Full ATS surveillance systems used for aerodrome control service (7.11) require dedicated approvals, calibration, and specific local procedures.',
        ],
        keywords: ['surveillance monitor', '7.10', '7.11', 'twr', 'supplementary', 'manoeuvring area', 'clearances'],
      },
      {
        id: 'v4-msaw-pd',
        title: 'MSAW Safety Net & Position Discrepancy',
        reference: 'MATS Part 3 Vol. IV, 7.13 & 7.14',
        units: ['APP', 'ACC'],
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
        id: 'v4-fis-methods',
        title: 'FIS Transmission Methods & APP–ACC Revision Thresholds',
        reference: 'MATS Part 3 Vol. IV, 8.1.3.1, 9.1.2.3 & 9.1.3.3.1',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Four authorized Flight Information Service delivery methods and time-revision coordination triggers between APP and ACC.',
        table: {
          headers: ['Item', 'Rule / Threshold', 'Clause'],
          rows: [
            ['FIS delivery (a–d)', '(a) Directed transmission (preferred, acknowledged); (b) general call; (c) broadcast; (d) data link', '8.1.3.1.1'],
            ['Approval requests', 'Required when departure-to-boundary flying time is below minimum coordination notice', '9.1.2.3.1'],
            ['EAT revision (APP→ACC)', 'Advise when APP-calculated EAT varies by 5 minutes (or agreed time)', '9.1.3.3.1 d)'],
            ['Holding fix ETA revision', 'Advise when arrival estimate over holding fix varies by 3 minutes (or agreed time)', '9.1.3.3.1 e)'],
          ],
        },
        keywords: ['fis', 'directed transmission', 'general call', 'broadcast', 'approval request', 'eat', '5 min', '3 min', '9.1.3.3.1'],
      },
      {
        id: 'v4-fis-alert',
        title: 'FIS Weather Window, Alerting Phases & Coordination',
        reference: 'MATS Part 3 Vol. IV, 8.1.3.2, 8.2.2.4 & 9.1–9.2',
        units: ['TWR', 'APP', 'ACC'],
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
    subtitle: 'ATS messages, conditional clearances, RCF, ACAS/VA/TIBA, ATIR & No-RPL, FPS (App. 8) & Indonesian Cruising Levels (App. 10).',
    cards: [
      {
        id: 'v5-messages',
        title: 'AFTN Priorities, ATS Movement Messages & AIDC',
        reference: 'MATS Part 3 Vol. V, 10.1.2 & 10.4.2.2–10.4.2.5',
        units: ['TWR', 'APP', 'ACC'],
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
        id: 'v5-conditional',
        title: 'Conditional Clearances — Exact 4-Part Sequence',
        reference: 'MATS Part 3 Vol. V, 11.2.7',
        units: ['TWR'],
        summary:
          'Strict runway safety protocol preventing premature entry onto an active runway during line-up or crossing.',
        bullets: [
          'Prerequisites: controller has visual observation of BOTH subject and conditional traffic, AND pilot receiving clearance confirms sighting the conditional traffic first.',
          'The aircraft/vehicle causing the condition must be the FIRST to pass in front of the other aircraft.',
          'Exact 4-part order: (1) Identification → (2) Condition → (3) Clearance → (4) Brief reiteration of condition.',
          'Example: "GIA123, BEHIND B737 ON SHORT FINAL, LINE UP BEHIND."',
        ],
        keywords: ['conditional clearance', '11.2.7', 'behind', 'line up behind', 'reiteration', 'visual'],
      },
      {
        id: 'v5-phrase-dl',
        title: 'Critical Phraseology, ADS-C & CPDLC',
        reference: 'MATS Part 3 Vol. V, 11.2–11.4, 12.4 & 13.2–13.3',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'High-risk wording distinctions preventing readback confusion and data-link errors.',
        bullets: [
          'NON-RVSM flights use "NEGATIVE RVSM" in initial call and readbacks (11.2.4–11.2.5).',
          '"MINIMUM FUEL" (11.3.1.3) notifies ATC that any change to existing clearance may result in landing below final reserve — not an emergency declaration.',
          '"STAND BY" vs. "MONITOR" (11.3.1.4 Note): Monitor means listen on frequency without establishing initial contact.',
          'ADS-C / CPDLC: verify log-on establishment, handle unsupported/rejected messages cleanly via voice fallback (12.4.3, 13.2–13.3).',
        ],
        keywords: ['negative rvsm', 'minimum fuel', 'stand by', 'monitor', 'ads-c', 'cpdlc'],
      },
      {
        id: 'v5-afis-fic',
        title: 'AFIS & FIC Advisory Phraseology',
        reference: 'MATS Part 3 Vol. V, 11.8',
        units: ['TWR', 'ACC'],
        summary:
          'Advisory-unit phraseology clearly distinguishes information services from binding air traffic control clearances.',
        bullets: [
          'AFIS/FIC officers provide traffic information ("NO REPORTED TRAFFIC"), meteorological/RVR reports, and runway surface conditions only.',
          'Advisory transmissions must NOT imitate ATC clearances (never issue "cleared to land" or "cleared for take-off" as AFIS).',
          'Pilots retain sole responsibility for collision avoidance and operational decisions at uncontrolled aerodromes.',
        ],
        keywords: ['afis', 'fic', '11.8', 'advisory', 'no reported traffic', 'uncontrolled'],
      },
      {
        id: 'v5-rcf',
        title: 'Radio Communication Failure (RCF) Assumptions',
        reference: 'MATS Part 3 Vol. V, 14.3.3',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Exact time windows governing ATC separation protection when an aircraft cannot receive or acknowledge radio transmissions.',
        table: {
          headers: ['Condition / Environment', 'Assumed Pilot Action / Hold Time', 'Clause'],
          rows: [
            ['VMC', 'Continue in VMC, land at nearest suitable aerodrome, and report arrival expeditiously', '14.3.3 a)'],
            ['IMC — Procedural airspace', 'Maintain last assigned speed & level (or MFA if higher) for 20 minutes after failing compulsory point', '14.3.3 b) 1)'],
            ['IMC — Surveillance airspace', 'Maintain last assigned speed & level (or MFA) for 7 minutes after level reached, 7600/ADS-B loss, or missed compulsory point (whichever later)', '14.3.3 b) 2)'],
          ],
        },
        keywords: ['rcf', '14.3.3', '7600', '20 minutes', '7 minutes', 'vmc', 'imc', 'compulsory reporting'],
      },
      {
        id: 'v5-emg-intercept',
        title: 'Emergency Descent, Strayed Aircraft & Interception',
        reference: 'MATS Part 3 Vol. V, 14.1.4, 14.4.1 & 14.5.1–14.5.2',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Rapid broadcast, coordination, and emergency-frequency duties for urgent descents and unidentified or strayed flights.',
        bullets: [
          'Emergency descent (14.1.4.1): immediately broadcast an emergency message, issue traffic info/instructions to safeguard others, pass minimum flight altitude + altimeter setting, and inform affected ATS units.',
          'Strayed VFR in IMC (14.4.1): treated as an aircraft in emergency — provide immediate navigational assistance and separation priority.',
          'Distress / interception broadcasts (14.5.1–14.5.2): transmit on active frequency and at suitable intervals on emergency frequency 121.5 MHz (backup inter-pilot 123.45 MHz).',
        ],
        keywords: ['emergency descent', '14.1.4', 'strayed', 'interception', '121.5', '123.45', 'mfa'],
      },
      {
        id: 'v5-contingency',
        title: 'Emergencies, Oceanic Offset & SLOP',
        reference: 'MATS Part 3 Vol. V, 14.1–14.2, 14.7.6 & 15.5',
        units: ['APP', 'ACC'],
        summary:
          'Contingency geometry and rapid mitigation protocols during abnormal or off-track events.',
        bullets: [
          'Unlawful interference check (14.1.3.2): watch for 7500 → 7700 transponder switching or discrete verification without endangering the flight.',
          'Oceanic contingency (14.2.3.2–3): maintain assigned level until on a 9.3 km (5.0 NM) parallel same-direction offset, then descend/climb 500 ft (1 000 ft above FL410).',
          'SLOP (15.5.4 a): offsets to the RIGHT of centreline in 0.1 NM increments up to 3.7 km (2 NM) where route spacing ≥28 km (15 NM), without notifying ATC.',
          'Similar call signs (14.7.6.5): advise crews, confirm readbacks thoroughly, and use full call signs.',
          'Communicable disease notification (15.6): coordinate promptly with port health and airport authorities.',
        ],
        keywords: ['slop', '2 nm', 'right', 'oceanic contingency', '5 nm', '500 ft', '1000 ft', 'similar call signs', '15.6'],
      },
      {
        id: 'v5-acas-va-tiba',
        title: 'ACAS/TCAS RA, Volcanic Ash & TIBA Broadcasts',
        reference: 'MATS Part 3 Vol. V, 14.7.3, 14.8.1–14.8.2 & 14.9.2.3',
        units: ['APP', 'ACC'],
        summary:
          'Non-interference during TCAS Resolution Advisories, volcanic ash escape support, and mandatory TIBA broadcast cadence.',
        bullets: [
          'ACAS/TCAS RA (14.7.3.2–14.7.3.3): controller SHALL NOT attempt to modify flight path until pilot reports "Clear of Conflict"; controller ceases separation responsibility for RA deviations until crew resumes ATC clearance.',
          'Volcanic ash cloud (14.8.2): treat inadvertent encounter as emergency; modify route/level only when requested by pilot (PIC holds final authority) or necessitated by traffic/airspace.',
          'TIBA broadcasts (14.9.2.3): transmit 10 min before entering/crossing/joining ATS route or reporting point, at 20-min intervals between distant points, and 2–5 min prior to FL change (plus at change).',
        ],
        keywords: ['acas', 'tcas', 'ra', 'clear of conflict', '14.7.3', 'volcanic ash', '14.8.2', 'tiba', '10 min', '20 min', '14.9.2.3'],
      },
      {
        id: 'v5-mil-balloon',
        title: 'Military Traffic & Unmanned Free Balloons',
        reference: 'MATS Part 3 Vol. V, 15.1 & 15.2',
        units: ['APP', 'ACC'],
        summary:
          'Special handling rules for non-standard military separation requests and high-altitude free balloons.',
        bullets: [
          'Military traffic (15.1): reduced separation between military aircraft requires recorded request and recorded instruction/approval confirming mutual operational responsibility.',
          'Unmanned free balloons (15.2): medium and heavy balloons require prior launch/trajectory coordination, flight monitoring, and traffic advisories up to and around 18 000 m (60 000 ft) reference altitude.',
        ],
        keywords: ['military', '15.1', 'balloon', 'unmanned free balloon', '15.2', '60000 ft', '18000 m'],
      },
      {
        id: 'v5-atir-rpl',
        title: 'Air Traffic Incident Report (ATIR) & No-RPL Policy',
        reference: 'MATS Part 3 Vol. V, 15.3 & 15.4',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Mandatory incident reporting for AIRPROX/hazards and Indonesia’s elimination of Repetitive Flight Plans (RPL).',
        bullets: [
          'Air Traffic Incident Report — ATIR (15.3.1): submit for AIRPROX or serious ATS hazards caused by faulty procedures, non-compliance, or ground facility failure.',
          'No Repetitive Flight Plans (15.4.1–15.4.2): Indonesia NO LONGER uses RPL, per DGCA Circular Letter No. SE 65 of 2015 and AIP Indonesia ENR 1.10 sub 1.14 — all flights use Filed Flight Plans (FPL).',
        ],
        keywords: ['atir', 'airprox', '15.3', 'rpl', 'repetitive flight plan', 'se 65', '2015', 'enr 1.10', '15.4'],
      },
      {
        id: 'v5-app8-fps',
        title: 'Appendix 8 — Flight Progress Strip Colours & Annotations',
        reference: 'MATS Part 3 Vol. V, App. 8 (8.1.2, 8.3.1 & 8.7) & App. 2',
        units: ['TWR', 'APP', 'ACC'],
        summary:
          'Official AirNav Indonesia paper FPS colour-coding and standardized ink annotation rules (plus updated App. 2 Flight Plan Form).',
        table: {
          headers: ['Strip Type / Annotation Rule', 'Official Standard'],
          rows: [
            ['Departure FPS', 'Light Blue'],
            ['Arrival FPS', 'Yellow'],
            ['Overflying FPS', 'White'],
            ['Local FPS', 'White'],
            ['Ink colour & time', 'Black or blue ink; 4-digit UTC time (HHMM)'],
            ['Corrections & verification', 'Single-line strike-through (never obscure); ✓ = passed & read back'],
          ],
        },
        bullets: [
          'FPS serves as operational reminder, planning tool, and reference (8.1.2). Appendix 2 contains the updated Flight Plan Form (Eff. 25-Aug-26).',
        ],
        keywords: ['fps', 'flight progress strip', 'appendix 8', 'light blue', 'yellow', 'white', 'ink', 'hhmm', 'strike-through', 'appendix 2'],
      },
      {
        id: 'v5-app10',
        title: 'Appendix 10 — Indonesian Cruising Levels (CASR 91.159 / 91.179)',
        reference: 'MATS Part 3 Vol. V, App. 10 (Tables 10-2 to 10-7)',
        units: ['TWR', 'APP', 'ACC'],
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
