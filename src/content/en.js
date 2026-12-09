import { edition } from "./edition";
import account from "./account.json";

const en = {
  nav: {
    home: "HOME",
    legacy: "PHILOSOPHY",
    masterplan: "MASTERPLAN",
    collections: "COLLECTIONS",
    lifestyles: "LIFESTYLE & GALLERY",
    location: "LOCATION",
    journal: "JOURNAL",
    enquiry: "ENQUIRY",
    menu: "MENU",
    close: "CLOSE",
    enquire: "ENQUIRE →",
    menuSubtitle: "Khao Yai, Thailand · Discover the Estate",
    menuCta: "ENQUIRE →",
    langToggle: "EN / TH",
    switchTo: "TH",
    switchLabel: "อ่านเป็นภาษาไทย",
    skip: "Skip to content",
    index: "Index",
  },

  cta: {
    exploreEstate: "ENTER THE ESTATE",
    watchFilm: "WATCH THE FILM",
    philosophy: "OUR PHILOSOPHY",
    legacy: "EXPLORE OUR PHILOSOPHY",
    collections: "VIEW COLLECTIONS",
    land: "DISCOVER LAND COLLECTION",
    masterplan: "EXPLORE MASTERPLAN",
    c1: "VIEW CRESTON I →",
    c2: "VIEW CRESTON II →",
    c3: "VIEW CRESTON III →",
    c4: "VIEW CRESTON IV →",
    enquire: "ENQUIRE →",
    enquireLand: "ENQUIRE →",
    enquireArch: "ENQUIRE →",
    directions: "Google Maps",
    backCollections: "BACK TO COLLECTIONS",
    returnHome: "RETURN TO HOME",
    submit: "ENQUIRE →",
    privacy: "PRIVACY NOTICE",
  },

  common: {
    phone: { confirmed: true, value: "+66 80 777 3636" },
    hours: { confirmed: false, value: null },
    sqm: "sq m",
    ref: "Ref.",
    viewFull: "View full size",
    close: "Close",
    previous: "Previous",
    next: "Next",
    call: "Call",
    write: "Email",
    directions: "Google Maps",
    enquire: "ENQUIRE →",
    bookVisit: "ENQUIRE →",
    rendering: "Illustrative image — architectural overview",
    renderingShort: "Illustrative",
    photograph: "COMPLETED ARCHITECTURAL REFERENCE · THE CRESTON HILL",
    storeys: { 1: "Single storey", 2: "Two storeys" },
    loading: "Loading",
    errorTitle: "This page could not be displayed.",
    errorText: "Please reload the page. If the problem continues, contact the estate team.",
    reload: "Reload",
    sourceNote:
      "Presented as an estate-wide spatial overview. Specific details are confirmed directly with the estate advisory team.",
  },

  home: {
    edition: edition.en,
    metaTitle: "The Creston Hill — Private Estate Land in Khao Yai",
    metaDesc:
      "Private estate land in a secluded Khao Yai valley — governed by thoughtful architectural guidelines, open to the home you envision with your own architect.",
    hero: {
      eyebrow: "PRIVATE ESTATE · KHAO YAI",
      title: "Where the Landscape Becomes Your Canvas.",
      lines: ["Where the Landscape", "Becomes Your Canvas."],
      lead: "Private estate land in a secluded Khao Yai valley — governed by thoughtful architectural guidelines, open to the home you envision with your own architect.",
      primary: "ENQUIRE →",
      secondary: "VIEW THE MASTERPLAN →",
      caption: "KHAO YAI · THE ESTATE",
      film: "Watch the film",
      filmTitle: "The Creston Hill — Estate Film",
      filmCaption: "Aerial arrival across the Mu Si valley and estate lake.",
      filmPlay: "Play film",
      filmPause: "Pause film",
      filmMute: "Mute sound",
      filmUnmute: "Unmute sound",
      filmReducedMotionNote: "Reduced motion is enabled — select play to watch the estate film.",
      scroll: "Scroll",
    },
    marquee:
      "KHAO YAI · PRIVATE ESTATE LAND · NATURE · ARCHITECTURE · LEGACY · A LIFE WELL PLACED",
    intro: {
      kicker: "01 / 06 · THE VISION",
      eyebrow: "THE CRESTON HILL",
      location: "Khao Yai, Thailand",
      statement: "A Secluded Enclave in the Foothills of Khao Yai.",
      body1:
        "Curated for those who prize space, stillness and understated grace. Framed by ancient ridges and open horizons, this valley invites your family to shape a life of enduring meaning.",
      body2: "“Where architecture follows the natural rhythm of the terrain.”",
      pillars: [
        { title: "Bespoke Freedom", subtitle: "APPOINT YOUR OWN ARCHITECT" },
        { title: "Governed Harmony", subtitle: "THOUGHTFUL ESTATE GUIDELINES" },
        { title: "Lasting Privacy", subtitle: "A LOW-DENSITY VALLEY" },
      ],
      cta: "EXPLORE OUR PHILOSOPHY →",
    },
    photograph: {
      alt: "Panoramic valley view across The Creston Hill in Khao Yai at sunset",
      caption: "THE CRESTON HILL · KHAO YAI — ILLUSTRATIVE IMAGE",
      quote:
        "“A rare valley does not ask to be mastered — only to be understood, respected and lived in well.”",
      attribution: "THE CRESTON HILL · KHAO YAI",
    },
    folio: {
      eyebrow: "02 / 06 · THE CURATED FOLIO",
      intro:
        "Three dimensions of the valley — from the land itself to a masterplanned stillness.",
      prevLabel: "Previous slide",
      nextLabel: "Next slide",
      slides: [
        {
          title: "LAND COLLECTION",
          sub: "ARCHITECTURAL FREEDOM IN KHAO YAI",
          body: "Begin with the land. Private valley plots across secluded planning zones, each offering its own orientation and the freedom to commission a home shaped around your family.",
          stats: "57 Private Plots · 8 Planning Zones · Pak Chong, Khao Yai",
          cta: "VIEW THE LAND COLLECTION →",
        },
        {
          title: "THE MASTERPLAN",
          sub: "SHAPED BY NATURAL ELEVATION, FACING STILL WATER",
          body: "Planned with low-density discipline. Wooded lanes follow the ridge contours, with the valley lake as the outlook, giving every plot room to breathe.",
          footnote:
            "Presented as an estate-wide spatial illustration. Exact plot boundaries are confirmed directly through official title documents.",
          cta: "VIEW THE MASTERPLAN →",
        },
        {
          title: "SANCTUARY LIVING",
          sub: "A QUIETER RHYTHM, AWAY FROM THE CITY",
          body: "Mornings touched by highland mist and long afternoons on sunlit terraces, removed from the urgency of the city.",
          cta: "EXPLORE LIFESTYLE & GALLERY →",
        },
      ],
    },
    monograph: {
      label: "02 / 06 · THE CURATED FOLIO",
      tabsLabel: "Curated folio slides",
      prevLabel: "Previous slide",
      nextLabel: "Next slide",
      illustrativeCaption: "ILLUSTRATIVE IMAGE",
      slides: {
        terrain: {
          tab: "The Terrain",
          eyebrow: "PRIVATE ESTATE · KHAO YAI",
          lines: ["Quiet permanence.", "A life apart."],
          body: "Private valley land in Khao Yai, where every plot follows the contours of the land and your home is designed to belong to it.",
          cta: "EXPLORE OUR PHILOSOPHY",
          alt: "Valley ridgelines and open green terrain at The Creston Hill in Khao Yai",
          stats: [
            { label: "ESTATE SCALE", value: "57 Private Plots", confirmed: false },
            { label: "PLANNING ZONES", value: "8 Zones", confirmed: false },
            { label: "SETTING", value: "Pak Chong, Khao Yai", confirmed: true },
          ],
        },
        craft: {
          tab: "Architectural Craft",
          eyebrow: "NATURAL MATERIALS · WARM PROPORTIONS · GENEROUS LIGHT",
          lines: ["Timeless form.", "Measured detail."],
          body: "Four completed architectural references — Creston I to IV — show what is possible within the estate's guidelines while owners appoint their own architect.",
          cta: "VIEW ARCHITECTURAL REFERENCES",
          alt: "Natural stone, walnut timber and sheltered veranda at The Creston Hill",
          stats: [
            { label: "SCALE", value: "Bespoke Proportions", confirmed: false },
            { label: "ARCHITECTURAL REFERENCES", value: "Creston I – IV (Completed)", confirmed: true },
            { label: "GOVERNANCE", value: "Estate Design Guidelines", confirmed: true },
          ],
        },
        sanctuary: {
          tab: "Private Sanctuary",
          eyebrow: "QUIET SECLUSION IN A KHAO YAI VALLEY",
          lines: ["Unhurried", "valley living."],
          body: "A secluded valley setting where unhurried living comes naturally, with the lake, groves and ridges of Khao Yai as your daily horizon.",
          cta: "EXPLORE LIFESTYLE & GALLERY",
          alt: "Still valley lake and sunlit terrace surrounded by Khao Yai hills",
          stats: [
            { label: "ELEVATION", value: "Khao Yai Foothills", confirmed: false },
            { label: "LANDSCAPE", value: "Lake Views & Groves", confirmed: true },
            { label: "SETTING", value: "Mu Si, Pak Chong, Khao Yai", confirmed: true },
          ],
        },
      },
    },
    architecturalReferences: {
      eyebrow: "03 / 06 · ARCHITECTURAL REFERENCES",
      title: "Singular by Design. United by Nature.",
      body: "Four completed architectural references — Creston I to IV — show the spatial and aesthetic possibilities within The Creston Hill's design guidelines. Owners commission their own home with their own architect.",
      note: "The Creston Hill is not a contractor. Owners appoint their own architects and builders within the estate’s design guidelines.",
      cta: "VIEW ARCHITECTURAL REFERENCES →",
    },
    legacy: {
      eyebrow: "04 / 06 · THE LEGACY",
      title: "A Place of Stillness. A Legacy for Generations.",
      text: "Conceived around reverence for the land and the privilege of stewardship — an estate to be lived in gracefully today and passed on with pride.",
      cta: "EXPLORE OUR PHILOSOPHY →",
      caption: "Lakeside sanctuary across The Creston Hill valley",
    },
    location: {
      eyebrow: "05 / 06 · LOCATION",
      title: "Khao Yai, Within Reach.",
      facts: [
        { label: "Setting", value: "Mu Si, Pak Chong, Khao Yai", confirmed: true },
        {
          label: "Nearest town",
          value: "Pak Chong — dining, medical care and daily essentials",
          confirmed: true,
        },
        {
          label: "Getting here",
          value: "Connected to Bangkok via Mittraphap Road (Highway 2)",
          confirmed: true,
        },
      ],
      cta: "VIEW LOCATION →",
    },
    facts: [
      { value: "57", label: "Private Estate Land Plots" },
      { value: "8", label: "Planning Zones" },
      { value: "4", label: "Completed Architectural References" },
    ],
    vision: {
      eyebrow: "01 / 06 · THE VISION",
      title: "Nature Sets the Rhythm. Architecture Answers.",
      text: "Curated for those who prize space, stillness and understated grace. Framed by ancient ridges and open horizons, this valley invites your family to shape a life of enduring meaning.",
      cta: "EXPLORE OUR PHILOSOPHY →",
      caption: "The valley lake and the quiet valley around it",
    },
    land: {
      eyebrow: "LAND COLLECTION",
      heading: "Begin with the Land.",
      body: "Private valley plots across secluded planning zones, each offering its own orientation and the freedom to commission a home shaped around your family.",
      cta: "VIEW THE LAND COLLECTION →",
    },
    masterplan: {
      eyebrow: "THE MASTERPLAN",
      title: "One Valley. Thoughtfully Governed.",
      text: "Planned with low-density discipline. Wooded lanes follow the ridge contours, with the valley lake as the outlook, giving every plot room to breathe.",
      cta: "VIEW THE MASTERPLAN →",
    },
    collections: {
      eyebrow: "03 / 06 · ARCHITECTURAL REFERENCES",
      title: "Singular by Design. United by Nature.",
      text: "Four completed architectural references — Creston I to IV — show the spatial and aesthetic possibilities within The Creston Hill's design guidelines. Owners commission their own home with their own architect.",
      body2:
        "The Creston Hill is not a contractor. Owners appoint their own architects and builders within the estate’s design guidelines.",
      cta: "VIEW ARCHITECTURAL REFERENCES →",
    },
    nature: {
      eyebrow: "SANCTUARY LIVING",
      title: "A Quieter World. A Lasting Legacy.",
      text: "Mornings touched by highland mist and long afternoons on sunlit terraces, removed from the urgency of the city.",
      cta: "EXPLORE LIFESTYLE & GALLERY →",
    },
    enquiry: {
      eyebrow: "06 / 06 · PRIVATE VIEWING",
      title: "A Private Viewing",
      text: "Each viewing is arranged individually. Our team will accompany you across the land and the show houses.",
      cta: "ENQUIRE →",
    },
  },

  estate: {
    metaTitle: "The Estate — The Creston Hill, Khao Yai",
    metaDesc: "A secluded enclave nestled in the foothills of Khao Yai.",
    hero: {
      eyebrow: "01 / 06 · THE VISION",
      lines: ["Where the Landscape", "Becomes Your Canvas."],
      lead: "A secluded enclave nestled in the foothills of Khao Yai.",
    },
    philosophy: {
      eyebrow: "02 / PHILOSOPHY",
      title: "Nature Sets the Rhythm. Architecture Answers.",
      paragraphs: [
        "Wooded ridges, still water and shifting mountain light set the terms here. The estate's design guidelines exist to protect them, so every home an owner commissions belongs to the valley rather than competing with it.",
        "Defined less by excess than by belonging, quiet permanence, and the freedom to live at your own pace.",
      ],
    },
    factsTitle: "The Estate in Detail",
    facts: [
      { label: "Estate Location", value: "Pak Chong District, Nakhon Ratchasima, Thailand" },
      { label: "Setting", value: "Wooded ridges and serene elevation of Khao Yai" },
      { label: "Estate Land", value: "57 plots · most around one rai" },
      { label: "Planning Zones", value: "A, B, C, D, E-1, E-2, F and G" },
      { label: "Core Offering", value: "LAND Collection" },
      {
        label: "Architectural References",
        value: "Four completed architectural references — Creston I, II, III and IV",
      },
    ],
    architecture: {
      eyebrow: "ARCHITECTURAL REFERENCES",
      title: "Four Perspectives. One Estate Setting.",
      text: "Four completed architectural references illustrating how bespoke homes may converse with the terrain within the Estate Design Guidelines.",
      caption: "COMPLETED ARCHITECTURAL REFERENCE · THE CRESTON HILL",
    },
    components: {
      eyebrow: "ONE MASTERPLAN",
      title: "Two Distinct Pillars.",
      items: [
        {
          name: "Land Collection",
          text: "Private estate parcels nestled within The Creston Hill—an enclave defined by space, stillness, and understated grace.",
          to: "/collections/land",
          cta: "DISCOVER LAND COLLECTION",
        },
        {
          name: "Architectural References",
          text: "Four completed architectural references — Creston I to IV — showing the spatial and aesthetic possibilities within The Creston Hill's design guidelines.",
          to: "/collections",
          cta: "VIEW ARCHITECTURAL REFERENCES →",
        },
      ],
      note: "The Creston Hill does not act as a construction contractor. Landowners appoint their own design and build teams.",
    },
  },

  legacy: {
    metaTitle: "Philosophy — The Creston Hill, Khao Yai",
    metaDesc:
      "Private estate land in Khao Yai, where design guidelines protect the valley and every owner builds with their own architect.",
    hero: {
      eyebrow: "02 / THE LEGACY",
      lines: ["Stewardship of the Land,", "Built to Endure."],
      lead: "The Creston Hill begins with the valley (its ridges, its light, its stillness) and asks every home to belong to it.",
    },
    body2: "A place to build once, and keep for generations.",
    rhythm: {
      eyebrow: "THE PRINCIPLE",
      heading: "Nature Sets the Rhythm. Architecture Answers.",
      body: "Wooded ridges, still water and shifting mountain light set the terms here. The estate's design guidelines exist to protect them, so every home an owner commissions belongs to the valley rather than competing with it.",
    },
    pillars: [
      {
        label: "I — RESPECT FOR TOPOGRAPHY",
        subhead: "Held for Generations",
        body: "Titled plot by plot along the natural contours of the valley: build once, and pass on.",
      },
      {
        label: "II — ENDURING STANDARDS",
        subhead: "A Shared Character",
        body: "American Contemporary guidelines keep the valley coherent, while every design remains the owner's own.",
      },
      {
        label: "III — A FAMILY LEGACY",
        subhead: "Your Own Architect",
        body: "The Creston Hill is not a contractor. Owners appoint their own architect, engineer and builder.",
      },
    ],
    disclaimer:
      "Four completed architectural references (Creston I–IV) stand within The Creston Hill. Owners commission their own home on their land parcel within the Estate Design Guidelines.",
    videoCaption:
      "Lakeside valley mist — Completed Architectural References at The Creston Hill.",
    built: {
      eyebrow: "ESTATE IMPRESSIONS",
      title: "Four Homes Already Standing.",
      text: "Creston I to IV show what the guidelines make possible: four interpretations, one valley.",
    },
    gallery: [
      { cap: "Valley lake and lakeside perspective" },
      { cap: "Dusk light across the estate waters" },
      { cap: "Creston IV · COMPLETED ARCHITECTURAL REFERENCE · THE CRESTON HILL" },
      { cap: "Sheltered pool terrace and garden pavilion" },
      { cap: "Private lawn and forested ridgeline" },
    ],
    archive: {
      eyebrow: "ESTATE DOCUMENTATION",
      title: "Confirmed Through Official Consultation.",
      text: "All parcel boundaries, design guidelines and site specifications are confirmed directly through our advisory team.",
      items: [
        {
          title: "Estate Design Guidelines",
          text: "Architectural principles preserving harmony across the valley.",
        },
        {
          title: "Masterplan Overview",
          text: "Spatial orientation of Zones A through G across 57 land plots.",
        },
        {
          title: "Private Consultation",
          text: "Individual parcel viewings arranged directly with our advisory team.",
        },
      ],
    },
  },

  masterplan: {
    metaTitle: "Masterplan — The Creston Hill, Khao Yai",
    metaDesc:
      "The Creston Hill masterplan: 57 private land plots, most around one rai, in eight low-density zones in a lakeside valley setting.",
    hero: {
      eyebrow: "MASTERPLAN · PAK CHONG, KHAO YAI",
      lines: ["One Valley.", "Thoughtfully Governed."],
      lead: "Private estate land arranged across low-density planning zones, following the valley's natural contours.",
      exploreCta: "EXPLORE THE PLAN ↓",
      caption:
        "ESTATE-WIDE SPATIAL ILLUSTRATION · EXACT BOUNDARIES PER OFFICIAL TITLE DOCUMENTS",
    },
    metrics: [
      { value: "57", label: "LAND PLOTS" },
      { value: "8", label: "ZONES" },
      { value: "~1", label: "RAI · TYPICAL PLOT" },
    ],
    mapNote: "Total Private Estate: 57 Land Plots",
    highlightsEyebrow: "MASTERPLAN PRINCIPLES",
    highlightsTitle: "Shaped Around the Valley.",
    highlights: [
      {
        confirmed: true,
        title: "Contoured Plot Orientation",
        text: "Plots follow the valley's natural slopes, opening towards the views and natural light.",
      },
      {
        confirmed: true,
        title: "Discreet Infrastructure",
        text: "Infrastructure is planned alongside the estate masterplan to support residential development within The Creston Hill's design guidelines.",
      },
      {
        confirmed: false,
        title: "Filtered Water Supply",
        text: "Pending estate confirmation.",
      },
    ],
    aerial: {
      eyebrow: "THE VALLEY ESTATE",
      title: "Explore the valley.",
      directory: "Estate Directory",
      badge: "Spatial Overview",
      alt: "Illustrative valley perspective of The Creston Hill in Mu Si, Pak Chong, Khao Yai",
      caption:
        "Illustrative valley perspective of The Creston Hill, Mu Si, Pak Chong, Khao Yai.",
      note: "Internal roads and open green corridors link all eight planning zones, with the valley lake as the estate's central view.",
      places: {
        overview: {
          name: "Valley Overview",
          label: "The Creston Hill",
          text: "A private low-density valley estate framed by wooded hills, still water, and open lawns in Mu Si, Khao Yai.",
        },
        creston: {
          name: "The Creston Hill",
          label: "Total Private Estate: 57 Land Plots",
          text: "Private estate land parcels within The Creston Hill. Individual plot dimensions, topography, and building guidelines are confirmed through private consultation.",
          cta: "DISCOVER LAND COLLECTION",
        },
      },
    },
    explorer: {
      eyebrow: "TOTAL PRIVATE ESTATE: 57 LAND PLOTS",
      heading: "Eight zones in the valley.",
      lead: "Eight low-density zones (A, B, C, D, E-1, E-2, F and G) set along the valley contours, with the lake and wooded ridges as their outlook.",
      title: "Explore by Zone",
      hint: "Select a zone to highlight its setting on the masterplan. Use the controls to zoom and pan.",
      all: "All Zones",
      zone: "Zone",
      plots: "plots",
      plotLabels: "Plot labels",
      total: "Total Private Estate: 57 Land Plots",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      reset: "Reset view",
      interactiveHint: "Hover or select a marker on the plan to inspect each area.",
      closeTooltip: "Close area note",
      exploreArea: "Explore collection",
      caption:
        "Total Private Estate: 57 Land Plots. Presented as an estate-wide spatial overview; exact parcel boundaries and specifications are confirmed through official estate documentation.",
      areas: {
        a: {
          tag: "Zone A · A1–A8",
          title: "Zone A · Lakeside Enclave",
          description:
            "Lakeside plots oriented towards the central lake and wooded ridges, including plot A1 where Creston IV stands as a completed architectural reference.",
          cta: "View Creston I",
        },
        b: {
          tag: "Zone B · B1–B10",
          title: "Zone B · Ridge Terrace",
          description:
            "Elevated hillside land plots along the northern ridge contour, capturing broad views over the valley canopy.",
          cta: "View Creston II",
        },
        c: {
          tag: "Zone C · C1–C8",
          title: "Zone C · Parkland Edge",
          description:
            "Private plots bordered by mature trees and open green corridors in the heart of the estate.",
          cta: "View Creston III",
        },
        d: {
          tag: "Zone D · D1–D7",
          title: "Zone D · South Meadow",
          description:
            "Generous valley plots tucked beside quiet internal lanes with southern mountain light.",
          cta: "View Creston IV",
        },
        e1: {
          tag: "Zone E-1 · E1-1–E1-6",
          title: "Zone E-1 · Central Grove",
          description:
            "Low-density plots positioned near the landscaped parkland and wooded valley walk.",
          cta: "View Collections",
        },
        e2: {
          tag: "Zone E-2 · E2-1–E2-4",
          title: "Zone E-2 · Inner Glade",
          description:
            "Secluded inner-valley parcels sheltered by mature trees and gentle natural slopes.",
          cta: "View Collections",
        },
        f: {
          tag: "Zone F · F1–F7",
          title: "Zone F · LAND Collection",
          description:
            "Contoured private land plots set along the western valley rise, open to bespoke homes within the Estate Design Guidelines.",
          cta: "Discover Land Collection",
        },
        g: {
          tag: "Zone G · G1–G7",
          title: "Zone G · Upper Slope",
          description:
            "Elevated land plots framing distant views across the foothills of Khao Yai.",
          cta: "Discover Land Collection",
        },
        parks: {
          tag: "Landscape · Open Space",
          title: "Communal Gardens",
          description:
            "Landscaped lawns, shaded groves and green corridors connecting the estate's planning zones.",
          cta: "Explore Lifestyle & Gallery",
        },
        lagoon: {
          tag: "Landscape · Water",
          title: "Valley Lake",
          description:
            "Still valley water reflecting morning mist and forested ridges at the heart of The Creston Hill.",
          cta: "Explore Philosophy",
        },
      },
    },
    archive: {
      eyebrow: "PRIVATE CONSULTATION",
      title: "A Considered Relationship with the Land.",
      text: "Speak directly with our advisory team to review zone orientations, parcel topography and the Estate Design Guidelines in detail.",
      cta: "ENQUIRE →",
    },
  },

  residences: {
    metaTitle: "Collections — The Creston Hill, Khao Yai",
    metaDesc:
      "Private Land Plots & Architectural References at The Creston Hill, Khao Yai — plots set across the valley's distinct elevations alongside Creston I–IV.",
    hero: {
      eyebrow: "04 / THE COLLECTIONS",
      lines: ["Private Land Plots &", "Architectural References."],
      lead: "Plots set across the valley's distinct elevations, alongside four completed architectural references showing what is possible within the estate's design guidelines.",
    },
    filters: {
      all: "ALL COLLECTIONS",
      land: "LAND COLLECTION",
      arch: "ARCHITECTURAL REFERENCES",
    },
    arch: {
      eyebrow: "PART 02 · ARCHITECTURAL REFERENCES",
      heading: "Architectural References, Creston I–IV.",
      sub: "Four completed architectural references showing the proportions, materials and indoor–outdoor connection possible within the estate's design guidelines.",
    },
    imageryNote:
      "The Creston Hill does not act as a construction contractor. Landowners appoint their own design and build teams.",
    land: {
      eyebrow: "PART 01 · PRIVATE LAND PLOTS",
      title: "Private Land Plots",
      text: "Plots set across the valley's distinct elevations. Landowners appoint their own architects, engineers and contractors to realise bespoke homes within the estate's design guidelines.",
      cta: "DISCOVER LAND COLLECTION",
      alt: "Elevated view across the private land plots and valley ridges at The Creston Hill, Khao Yai",
    },
    explore: "Explore",
    compare: {
      title: "Completed Architectural References at a Glance",
      cols: {
        type: "Architectural Reference",
        ref: "Ref.",
        area: "Reference Home Area",
        storeys: "Storeys",
        masters: "Master Suites",
        garage: "Garage + Parking",
        staff: "Staff Quarters",
      },
    },
  },

  residence: {
    all: "BACK TO COLLECTIONS",
    completedCaption: "COMPLETED ARCHITECTURAL REFERENCE · THE CRESTON HILL",
    crestonIvInteriorViewing: "Interior viewing by appointment",
    crestonIvPlotNote: {
      eyebrow: "PLOT A1 · INTERIOR VIEWING",
      headline: "Interior viewing by appointment.",
      body: "Creston IV stands on plot A1 as a completed architectural reference. Connect with our advisory team to arrange a guided visit.",
    },
    specEyebrow: "COMPLETED ARCHITECTURAL REFERENCE",
    specNote:
      "Creston I to IV are four completed architectural references demonstrating what may be built within The Creston Hill's design guidelines. Owners commission their own home with their own architect; all enquiries are handled directly through our advisory team.",
    disclaimer:
      "Creston I to IV are four completed architectural references demonstrating what may be built within The Creston Hill's design guidelines. Owners commission their own home with their own architect; all enquiries are handled directly through our advisory team.",
    reference: "Completed Architectural Reference",
    plansEyebrow: "PRIVATE CONSULTATION",
    plansTitle: "Shared privately, on request.",
    plansText:
      "Detailed architectural briefs, site specifications, and Estate Design Guidelines are shared directly by our estate advisory team during private consultation.",
    plansCta: "ENQUIRE →",
    photosEyebrow: "COMPLETED PHOTOGRAPHY",
    photosTitle: "Built in the Valley.",
    photosNote:
      "Photographs of this completed architectural reference at The Creston Hill, illustrating spatial and material possibilities within the Estate Design Guidelines.",
    renderingsEyebrow: "ARCHITECTURAL OVERVIEW",
    renderingsNote:
      "Completed architectural references showing spatial and material possibilities within the Estate Design Guidelines.",
    enquire: "ENQUIRE →",
    next: "NEXT ARCHITECTURAL REFERENCE",
    facts: {
      area: "Reference Home Area",
      ref: "Ref. Code",
      storeys: "Storeys",
    },
    photoCaps: {
      front: "Front elevation",
      lakeside: "Lakeside elevation",
      dusk: "Lakeside elevation at dusk",
      pool: "Pool terrace",
      pavilion: "Pool and garden pavilion",
      living: "Living room",
      livingDining: "Living and dining rooms",
      kitchen: "Kitchen",
      dining: "Dining room",
      family: "Family room and kitchen",
      arrival: "Arrival court",
      foyer: "Rotunda foyer",
      garden: "Garden elevation",
      bedroom: "Bedroom",
      twin: "Twin bedroom",
      bathroom: "Bathroom",
      lounge: "Sitting salon",
      masterBedroom: "Master bedroom suite",
      masterSuite: "Master suite gallery",
      lowerMaster: "Lower master bedroom",
      upperMaster: "Upper master bedroom",
      lakesideSuite: "Lakeside master bedroom",
      staircase: "Curved timber staircase",
      staircaseGallery: "Staircase gallery",
      dressing: "Walk-in dressing room",
      guestBedroom: "Guest bedroom",
      study: "Reading corner",
    },
  },

  residencesData: {
    a: {
      eyebrow: "ARCHITECTURAL REFERENCE · I",
      type: "Creston I",
      subtitle: "Classic American Estate Presence",
      desc: "Completed architectural reference featuring timeless symmetry, pitched rooflines, and generous verandas framed for panoramic valley views.",
      body: "Conceived for grand yet effortless living—uniting soaring double-height rooms with sheltered outdoor terraces and natural stone detailing.",
      viewCta: "VIEW CRESTON I →",
      features: [
        "1 master bedroom with en suite bath",
        "2 bedrooms",
        "2 bathrooms",
        "1 powder room",
        "Indoor and outdoor fireplaces",
        "Saltwater-chlorinated pool and pool terrace",
        "Gourmet kitchen",
        "Thai kitchen",
        "Laundry",
        "Meditation room",
        "2-car garage and 1 parking space",
        "Maid's bedroom with bath",
      ],
    },
    b: {
      eyebrow: "ARCHITECTURAL REFERENCE · II",
      type: "Creston II",
      subtitle: "Crafted Warmth and Timeless Proportion",
      desc: "Completed architectural reference expressing an intimate dialogue of natural timber, warm masonry, and light-filled interiors.",
      body: "Thoughtfully zoned to balance vibrant family gatherings with secluded private wings, grounded in tactile, enduring materials.",
      viewCta: "VIEW CRESTON II →",
      features: [
        "Single-storey plan",
        "1 master bedroom with en suite bath",
        "2 bedrooms",
        "2 bathrooms",
        "1 powder room",
        "Indoor and outdoor fireplaces",
        "Saltwater-chlorinated pool and pool terrace",
        "Gourmet kitchen",
        "Thai kitchen",
        "Laundry",
        "Meditation room",
        "2-car garage and 1 parking space",
        "Maid's bedroom with bath",
      ],
    },
    c: {
      eyebrow: "ARCHITECTURAL REFERENCE · III",
      type: "Creston III",
      subtitle: "Modern Countryside Architectural Grace",
      desc: "Completed architectural reference combining clean contemporary lines with natural textures, expansive glazing, and seamless indoor-outdoor flow.",
      body: "Designed to dissolve visual boundaries between the home and the surrounding forest ridges, inviting mountain breezes into every room.",
      viewCta: "VIEW CRESTON III →",
      features: [
        "Lower master bedroom with en suite bath",
        "Upper master bedroom with en suite bath",
        "2 bedrooms",
        "2 bathrooms",
        "1 powder room",
        "Indoor and outdoor fireplaces",
        "Saltwater-chlorinated pool and pool terrace",
        "Gourmet kitchen",
        "Thai kitchen",
        "Laundry",
        "Meditation room",
        "2-car garage and 2 parking spaces",
        "2 maid's bedrooms with bath",
      ],
    },
    d: {
      eyebrow: "ARCHITECTURAL REFERENCE · IV",
      type: "Creston IV",
      subtitle: "Timeless Elegance for Multi-Generational Living",
      desc: "Completed architectural reference showcasing expansive proportions engineered for privacy, permanence, and multi-generational family life.",
      body: "Featuring private courtyard gardens, distinct bedroom pavilions, and gracious entertaining suites—crafted as an enduring family compound.",
      viewCta: "VIEW CRESTON IV →",
      features: [
        "Lower master bedroom with en suite bath",
        "Upper master bedroom with en suite bath",
        "2 bedrooms",
        "2 bathrooms",
        "1 powder room",
        "Indoor and outdoor fireplaces",
        "Saltwater-chlorinated pool and pool terrace",
        "Gourmet kitchen",
        "Thai kitchen",
        "Laundry",
        "Meditation room",
        "3-car garage and 2 parking spaces",
        "2 maid's bedrooms with bath",
      ],
    },
  },

  land: {
    metaTitle: "LAND Collection — The Creston Hill, Khao Yai",
    metaDesc:
      "Space for Your Own Vision. A private introduction to estate land at The Creston Hill, where the landscape comes first.",
    hero: {
      eyebrow: "04 / LAND COLLECTION",
      lines: ["Space for", "Your Own Vision."],
      lead: "A private introduction to estate land at The Creston Hill, where the landscape comes first.",
    },
    editorial: {
      eyebrow: "LAND COLLECTION",
      lines: ["The Land", "Collection"],
      subtitle: "A quiet valley, carefully kept.",
      body: "A rare chance to own generous land in a quiet Khao Yai valley, where nature, privacy and permanence come first.",
      cta: "EXPLORE THE LAND →",
      indexLabel: "COLLECTIONS",
      landNavLabel: "LAND COLLECTION",
      stripAlts: [
        "Sunset mist drifting across the Khao Yai valley hills",
        "Lakeside sanctuary and forested ridgelines at The Creston Hill",
        "Estate cascading waterfall and sunlit valley trees",
        "Tranquil estate lake framed by wooded slopes",
      ],
    },
    alt: "Illustrative aerial overview of the private land parcels at The Creston Hill, Khao Yai",
    caption:
      "Illustrative aerial overview of the valley estate at The Creston Hill, Khao Yai.",
    facts: {
      eyebrow: "ARCHITECTURAL FREEDOM",
      title: "The Freedom to Begin with Land.",
      text: "Engage directly with our estate advisory team to review approved architectural guidelines and site specifications prior to selecting your parcel.",
      items: [
        { label: "Estate Land", value: "57 plots · most around one rai" },
        { label: "Planning Zones", value: "A, B, C, D, E-1, E-2, F and G" },
        { label: "Estate Location", value: "Pak Chong District, Nakhon Ratchasima, Thailand" },
      ],
      zonesLabel: "Planning Zones",
      countNote:
        "Exact parcel boundaries, land area measurements and permitted residential uses are confirmed exclusively through official estate documentation.",
      cta: "EXPLORE MASTERPLAN",
    },
    guidelines: {
      eyebrow: "LAND & BUILDING GUIDELINES",
      title: "Measured Parameters & Design Review.",
      lead: "Key dimensional baselines and review conditions governing private home construction across The Creston Hill, as set out in the estate house rules.",
      metrics: [
        {
          label: "TIMEFRAME",
          value: "3 YEARS",
          summary: "Construction commencement following title transfer.",
          note: "Owners begin building within three years of title transfer.",
        },
        {
          label: "MAXIMUM HEIGHT",
          value: "12 METRES",
          summary: "Maximum building height permitted.",
          note: "Measured from the road level in front of the plot to the top of the roof.",
        },
        {
          label: "SITE COVERAGE",
          value: "50 : 50",
          summary: "Built footprint to open space ratio.",
          note: "Ratio of built area to open space on the plot.",
        },
        {
          label: "EAVE SETBACK",
          value: "4 METRES",
          summary: "Minimum roof-eave setback from plot boundary.",
          note: "Clearance on all sides, measured from the roof eaves.",
        },
      ],
      review: {
        eyebrow: "DESIGN REVIEW",
        title: "Architectural Governance & Owner Freedom.",
        lead: "Every home is commissioned independently by the landowner, and each design is reviewed to ensure it sits within the estate's Modern American Contemporary character.",
        items: [
          {
            title: "Pre-Construction Submission",
            text: "Architectural drawings must be submitted to The Creston Hill for design review prior to commencing construction.",
          },
          {
            title: "15-Day Review Turnaround",
            text: "Design review takes no more than 15 days.",
          },
          {
            title: "Independent Contractor Appointment",
            text: "Landowners appoint their own architects, engineers and construction contractors.",
          },
          {
            title: "Estate Construction Regulations",
            text: "All building works must comply with the official estate construction regulations.",
          },
          {
            title: "Modern American Contemporary",
            text: "Owners are free in their design, provided the home reads as part of the valley's Modern American Contemporary character, with materials and colours that harmonise with the estate.",
          },
        ],
      },
      footnote:
        "All numerical limits, measurement baselines and review conditions are governed by the official estate house rules and construction regulations shared during private consultation.",
    },
    verify: {
      eyebrow: "PARCEL CONSULTATION",
      title: "Begin with the Setting.",
      body: "Exact parcel boundaries, land area measurements and permitted residential uses are confirmed exclusively through official estate documentation.",
      items: [
        "Individual parcel boundaries, land area measurements, and topography.",
        "Approved Estate Design Guidelines and permitted residential uses.",
        "Site orientation, access and utility provisions.",
        "Private consultation and full estate documentation shared directly through our advisory team.",
      ],
      cta: "ENQUIRE →",
    },
  },

  amenities: {
    metaTitle: "Lifestyle & Gallery — The Creston Hill, Khao Yai",
    metaDesc:
      "Living in Harmony with Nature's Pace. Step away from the city's pace into a Khao Yai valley where time slows.",
    hero: {
      eyebrow: "05 / LIFESTYLE & GALLERY",
      lines: ["Living in Harmony", "with Nature's Pace."],
      lead: "Step away from the city's pace into a valley where time slows.",
    },
    editorial: {
      eyebrow: "05 / LIFESTYLE & GALLERY",
      lines: ["Living in Harmony", "with Nature's", "Pace."],
      lead: "Step away from the city's pace into a valley where time slows.",
      subHeading: "A Place for Unhurried Time.",
      subBody:
        "Crisp Khao Yai mornings, light filtering through the trees, and still evenings: a place for family time, amid quiet, understated architecture.",
      cta: "EXPLORE THE GALLERY →",
      prevLabel: "Previous photograph",
      nextLabel: "Next photograph",
      galleryHeading: "The Valley in Photographs",
    },
    composed: {
      eyebrow: "LIFESTYLE & GALLERY",
      title: "A Life Well Composed.",
      lead: "Space, natural beauty and the quiet luxury of time, in harmony at The Creston Hill.",
      cta: "VIEW THE GALLERY ↓",
      locationLabel: "KHAO YAI, THAILAND",
      introLines: ["Days Set by", "the Valley’s Light."],
      introBody:
        "Mornings over the misted valley. Long afternoons on open land. Evenings that end beneath the ridges.",
      moments: [
        {
          no: "01",
          title: "Morning",
          text: "Light arrives slowly across the valley, through the mist and over the lake.",
        },
        {
          no: "02",
          title: "Afternoon",
          text: "Space to walk, to read and to look out across open green land.",
        },
        {
          no: "03",
          title: "Evening",
          text: "The valley cools, the ridges soften and the day closes quietly.",
        },
      ],
      galleryEyebrow: "GALLERY",
      galleryTitle: "The Valley, Seen.",
      galleryNote: "Images are illustrative.",
    },
    themes: [
      {
        numeral: "I",
        title: "The Terrain",
        text: "Ridges, valleys and the surrounding green.",
      },
      {
        numeral: "II",
        title: "The Craft",
        text: "Natural materials in detail.",
      },
      {
        numeral: "III",
        title: "The Spaces",
        text: "Airy proportions and easy indoor–outdoor flow.",
      },
    ],
    sec1: {
      eyebrow: "A SENSE OF PLACE",
      heading: "The Everyday, Beautifully Considered.",
      body: "From morning mist drifting across still waters to fireside evenings beneath starlit skies, life here unfolds without haste.",
    },
    sec2: {
      eyebrow: "VALLEY RHYTHM",
      heading: "Moments Shaped by Nature.",
      body: "Where expansive lawns, quiet lanes and mountain air invite reflection and easy gathering, with the lake as the backdrop.",
    },
    residence: {
      eyebrow: "A SENSE OF PLACE",
      title: "The Everyday, Beautifully Considered.",
      items: [
        {
          title: "Pool and pool terrace",
          text: "Sheltered outdoor terraces opening toward private gardens and mountain light.",
        },
        {
          title: "Indoor and outdoor fireplaces",
          text: "For crisp Khao Yai evenings beneath starlit valley skies.",
        },
        {
          title: "Quiet retreat spaces",
          text: "Contemplative rooms set apart for stillness and restoration.",
        },
        {
          title: "Gourmet and working kitchens",
          text: "Spaces proportioned for effortless hosting and unhurried family dining.",
        },
        {
          title: "Private staff quarters",
          text: "Discreetly planned quarters preserving household ease and privacy.",
        },
      ],
    },
    estate: {
      eyebrow: "VALLEY RHYTHM",
      title: "Moments Shaped by Nature.",
      items: [
        {
          title: "Still valley waters",
          text: "The valley lake, the estate's central view, reflecting morning mist and wooded ridges.",
        },
        {
          title: "Expansive lawns",
          text: "Open green corridors and landscaped parks woven between zones.",
        },
        {
          title: "Tree-lined lanes",
          text: "Quiet tree-lined internal roads inviting unhurried morning walks.",
        },
        {
          title: "Mountain air",
          text: "Cool air in the foothills of Khao Yai.",
        },
      ],
      note: "Four completed architectural references (Creston I–IV) stand within The Creston Hill; owners commission their own home on their land parcel within the Estate Design Guidelines.",
    },
    beyond: {
      eyebrow: "THE KHAO YAI REGION",
      title: "Khao Yai.",
      items: [
        {
          title: "Khao Yai National Park",
          text: "Thailand's first national park, established in 1962.",
        },
        {
          title: "A World Heritage forest",
          text: "Part of the Dong Phayayen–Khao Yai Forest Complex, a protected highland forest reserve.",
        },
        {
          title: "The Khao Yai countryside",
          text: "A highland region of forested hills, cool seasonal air and quiet valley landscapes.",
        },
      ],
    },
    gallery: [
      { cap: "Limestone garden waterfall and sunlit estate terrace" },
      { cap: "Evening reflection across the valley lake and Khao Yai ridge" },
      { cap: "Morning mist drifting above the lakeside valley" },
      { cap: "Morning stillness along the pool terrace" },
      { cap: "Unhurried private dining" },
      { cap: "Lakeside light and sheltered veranda" },
    ],
  },

  location: {
    metaTitle: "Location — The Creston Hill, Khao Yai",
    metaDesc:
      "Secluded, Yet Within Easy Reach. Set in Mu Si, Pak Chong, The Creston Hill is surrounded by the landscape of Khao Yai, while Pak Chong town and the routes to Bangkok remain within easy reach.",
    hero: {
      eyebrow: "06 / LOCATION · KHAO YAI",
      lines: ["Secluded, Yet", "Within Easy Reach."],
      lead: "Set in Mu Si, Pak Chong, The Creston Hill is surrounded by the landscape of Khao Yai, while Pak Chong town and the routes to Bangkok remain within easy reach.",
      caption: "The valley setting in Khao Yai",
    },
    connectivityEyebrow: "CONNECTIVITY",
    connectivityTitle: "Connected to Pak Chong and Bangkok.",
    connectivity: [
      {
        confirmed: true,
        title: "Pak Chong Town",
        text: "Shopping in Pak Chong about 20 minutes; Bangkok Hospital Pak Chong 25 minutes; Chokchai Farm 30 minutes.",
      },
      {
        confirmed: false,
        title: "Airports",
        text: "Don Mueang Airport 155 km; Suvarnabhumi Airport 179 km.",
      },
      {
        confirmed: true,
        title: "Getting Here",
        text: "Connected to Bangkok via Mittraphap Road (Highway 2).",
      },
    ],
    sec1: {
      eyebrow: "THE SETTING",
      heading: "A Setting Worth Experiencing.",
      body: "Situated in Mu Si, Pak Chong, Nakhon Ratchasima — surrounded by the forested landscape of Khao Yai yet removed from the urgency of the city.",
    },
    botanicals: [
      { label: "Forest" },
      { label: "Flora" },
      { label: "Highland air" },
    ],
    indicativeMap: {
      ariaLabel:
        "Indicative map showing The Creston Hill in Khao Yai, Pak Chong, Nakhon Ratchasima",
      parkLine1: "KHAO YAI",
      parkLine2: "NATIONAL PARK",
      insetLine1: "KHAO YAI",
      insetLine2: "THAILAND",
      mainRoad: "Main road",
      parkLegend: "National park (indicative)",
      disclaimer: "Indicative only · not to scale",
    },
    sec2: {
      eyebrow: "THE ARRIVAL",
      heading: "A Quiet Arrival. A Distinct Setting.",
      body: "Entering through a tree-lined valley road, the ground rises and the horizon opens to the mountains.",
    },
    addressLabel: "ESTATE LOCATION",
    addressDetail:
      "The Creston Hill\n555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450, Thailand",
    map: {
      eyebrow: "ESTATE LOCATION",
      title: "Google Map — Pak Chong District, Nakhon Ratchasima",
      hint: "Zoom and move the map to explore Khao Yai",
      load: "Show the map",
      consent:
        "The map is provided by Google and loads only when you choose to show it. Google may set cookies and receive your IP address.",
      note: "The map shows Pak Chong District for regional orientation. Arrival directions are shared directly by our estate team.",
      cta: "Open in Google Maps",
    },
    visit: {
      eyebrow: "PRIVATE BY NATURE",
      title: "Experience the estate at your own pace.",
      text: "For further information about THE CRESTON HILL, please contact the estate team.",
    },
  },

  contact: {
    metaTitle: "Private Enquiry — The Creston Hill, Khao Yai",
    metaDesc:
      "For further details or a private viewing at The Creston Hill, please connect with our advisory team.",
    hero: {
      eyebrow: "ENQUIRY",
      lines: ["A Private", "Enquiry"],
      lead: "The Creston Hill · Khao Yai",
    },
    details: {
      visit: "ESTATE LOCATION",
      address: "555 Moo 3, Mu Si, Pak Chong, Nakhon Ratchasima 30450, Thailand",
      call: "TELEPHONE",
      write: "Email",
      hours: "ADVISORY HOURS",
      hoursValue: "",
    },
    pillars: [
      {
        numeral: "I",
        title: "Walk-in visits",
        text: "Visitors are welcome to walk in. Interior viewing of Creston IV, the architectural reference on plot A1, is by appointment.",
      },
      {
        numeral: "II",
        title: "Guided viewings",
        text: "A guided visit across the land and masterplan is arranged once your appointment is confirmed.",
      },
      {
        numeral: "III",
        title: "Your own architect",
        text: "The Creston Hill is not a contractor. You appoint your own architect, with designs aligned to the estate guidelines.",
      },
    ],
    closing: {
      heading: "Where the landscape becomes your canvas.",
      cta: "VIEW THE MASTERPLAN →",
    },
    form: {
      eyebrow: "PRIVATE CLIENT DESK",
      title: "We Look Forward to Hearing from You.",
      lead: "For further details or a private viewing at The Creston Hill, please connect with our advisory team.",
      name: "FULL NAME",
      namePlaceholder: "Enter your full name",
      email: "EMAIL ADDRESS",
      emailPlaceholder: "name@domain.com",
      phone: "TELEPHONE",
      phonePlaceholder: "Contact number",
      phoneHint: "Optional",
      interest: "YOUR INTEREST",
      interestPlaceholder: "Select your interest",
      preferredDate: "PREFERRED VIEWING DATE",
      preferredDateHint: "Optional",
      message: "MESSAGE",
      messagePlaceholder: "How may we assist you?",
      consentPre:
        "I agree that Phu Pob Fa Co., Ltd., data controller for The Creston Hill, may use these details to respond to my enquiry, in line with the",
      consentLink: "Privacy Notice",
      marketingConsent: "I would like to receive occasional news from The Creston Hill.",
      submit: "ENQUIRE →",
      sending: "SENDING",
      confidentiality:
        "Your details are used only to respond to your enquiry and are never shared with third parties.",
      verticalLabel: "KHAO YAI · PRIVATE ESTATE",
      illustrativeBadge: "ILLUSTRATIVE IMAGE",
      referenceLabel: "Enquiry reference",
      interests: {
        land: "Estate land",
        viewing: "Guided viewing",
        both: "Both",
      },
      errors: {
        name: "Please enter your full name.",
        nameLength: "Please enter at least 2 characters for your full name.",
        emailRequired: "Please enter your email address.",
        email: "Please enter a valid email address.",
        phone: "Please enter a valid telephone number, or leave it blank.",
        interest: "Please select your area of interest.",
        message: "Please enter your message or preferred viewing dates.",
        messageLength: "Please keep your message within 2,000 characters.",
        consent: "Please confirm you have read the Privacy Notice.",
      },
      successTitle: "Thank you.",
      successText: "Thank you. A member of our estate team will be in touch personally.",
      another: "Send another enquiry",
      failTitle: "Your enquiry could not be sent.",
      failText: "Please try again in a moment.",
    },
  },

  footer: {
    banner: {
      eyebrow: "PRIVATE BY NATURE",
      heading: "Experience the estate at your own pace.",
      body: "For further information about THE CRESTON HILL, please contact the estate team.",
      cta: "ENQUIRE →",
    },
    appointment: {
      homeTag: "06 / 06 · PRIVATE VIEWING",
      heading: "A Private Viewing",
      line1:
        "Each viewing is arranged individually. Our team will accompany you across the land and the show houses.",
      policy: {
        confirmed: true,
        text: "Visits welcome. Guided viewings by confirmed appointment.",
      },
      cta: "ENQUIRE →",
      alt: "Twilight view across the valley landscape at The Creston Hill in Khao Yai",
    },
    taglineLines: ["Where Nature Shapes", "a Finer Life."],
    logo: "THE CRESTON HILL",
    tagline: "Where Nature Shapes a Finer Life.",
    locationLine: "KHAO YAI · THAILAND",
    explore: "NAVIGATION",
    contact: "PRIVATE CLIENT DESK",
    follow: "FOLLOW",
    mapsLabel: "Google Maps",
    mapsTooltip: "View estate on Google Maps",
    facebookLabel: "Facebook",
    facebookTooltip: "Follow on Facebook",
    nav: {
      home: "HOME",
      legacy: "PHILOSOPHY",
      masterplan: "MASTERPLAN",
      collections: "COLLECTIONS",
      lifestyles: "LIFESTYLE & GALLERY",
      location: "LOCATION",
      journal: "JOURNAL",
    },
    legal: "© 2026 THE CRESTON HILL. ALL RIGHTS RESERVED.",
    ipNotice:
      "All content, photography and design on this website are the intellectual property of The Creston Hill and may not be used without prior written permission.",
    pdpaController:
      "Data Controller: Phu Pob Fa Co., Ltd. (บริษัท ภูพบฟ้า จำกัด) · PDPA B.E. 2562",
    privacyLabel: "Privacy Policy",
    termsLabel: "Terms & Conditions",
    cookieSettings: "Cookie Preferences",
    disclaimer:
      "Four completed architectural references (Creston I–IV) stand within The Creston Hill. Specific parcel boundaries and specifications are confirmed exclusively through official estate documentation.",
  },

  cookies: {
    eyebrow: "Privacy & Cookies",
    title: "Your privacy preferences.",
    summary:
      "We use essential cookies to keep this site reliable, and optional cookies — only with your consent — for visitor insights, saved viewing preferences, and interactive maps.",
    acceptAll: "Accept all",
    rejectAll: "Reject non-essential",
    manage: "Manage preferences",
    detailsLink: "Privacy notice",
    moreDetails: "More details",
    hideDetails: "Hide details",
    detailsSummary:
      "Strictly necessary cookies remain active for navigation, security, and recording your consent choice. Non-essential categories stay off unless you allow them.",
    modalEyebrow: "Cookie Preferences",
    modalTitle: "Manage your privacy choices.",
    modalLead:
      "Choose which optional cookie categories you wish to enable. You can revisit or change these settings at any time from the footer.",
    alwaysActive: "Always active",
    enabledLabel: "Enabled",
    disabledLabel: "Disabled",
    savePreferences: "Save preferences",
    savedToast: "Your cookie preferences have been saved.",
    categories: {
      essential: {
        title: "Strictly necessary",
        desc: "Required for core page routing, language switching, form security, and remembering your consent decision.",
      },
      analytics: {
        title: "Analytics & insights",
        desc: "Helps us understand overall readership and which estate collections visitors spend time viewing, without selling personal data.",
      },
      preferences: {
        title: "Site preferences",
        desc: "Remembers your preferred display language and viewing adjustments across visits.",
      },
      media: {
        title: "Embedded maps & media",
        desc: "Allows third-party providers such as Google Maps to load interactive area maps and embedded location services.",
      },
    },
  },

  lightbox: {
    eyebrow: "Lifestyle & Gallery",
    openImage: "Open fullscreen view",
    close: "Close gallery",
    previous: "Previous image",
    next: "Next image",
    hint: "Arrow keys to navigate · ESC to close",
    counterLabel: "Image",
    of: "of",
    thumbnailsLabel: "Gallery thumbnails",
  },

  journal: {
    metaTitle: "The Journal — The Creston Hill, Khao Yai",
    metaDesc:
      "Notes from the Valley. Land, architecture and the slower rhythm of life in Khao Yai.",
    lifestylesLink: "The Journal →",
    illustrativeCaption: "ILLUSTRATIVE IMAGE",
    filterLabel: "Journal categories",
    readCta: "READ →",
    minRead: "min read",
    backToJournal: "← THE JOURNAL",
    articleNavLabel: "Article navigation",
    prevArticle: "← PREVIOUS",
    nextArticle: "NEXT →",
    hero: {
      eyebrow: "THE CRESTON HILL JOURNAL",
      lines: ["Notes from", "the Valley."],
      sub: "Land, architecture and the slower rhythm of life in Khao Yai.",
      cta: "READ THE JOURNAL →",
      alt: "Khao Yai valley light shifting from dusk to dawn above The Creston Hill",
    },
    categories: {
      all: "ALL",
      land: "LAND",
      architecture: "ARCHITECTURE",
      landscape: "LANDSCAPE",
      living: "LIVING",
    },
  },

  experience: {
    metaTitle: "360° Experiences — The Creston Hill, Khao Yai",
    metaDesc:
      "Explore the four completed architectural references (Creston I–IV) through curated photography. Verified 360° captures are published only once authenticated.",
    status: "CURATED ARCHITECTURAL PHOTOGRAPHY · VERIFIED 360° PENDING",
    hero: {
      eyebrow: "ARCHITECTURAL OVERVIEW",
      lines: ["Creston I to IV,", "space by space."],
      lead: "Explore photography of the four completed architectural references before arranging a private viewing.",
    },
    refs: {
      eyebrow: "ARCHITECTURAL REFERENCES",
      title: "Choose an Architectural Reference.",
      text: "Each sequence presents photography of one of the four completed architectural references at The Creston Hill.",
      badge: "Completed Reference",
      photos: "Completed Photographs",
      renderings: "Architectural Illustrations",
    },
    pano: {
      eyebrow: "PANORAMIC VIEW",
      title: "Across the Valley Lake.",
      hint: "Drag, or use the arrow keys, to look around",
      badge: "Panoramic photograph",
      left: "Look left",
      right: "Look right",
      honesty:
        "This is a wide-angle photograph, not a 360° capture. Interactive 360° tours will be added only once verified 360° material is approved.",
    },
    gate: {
      eyebrow: "VERIFIED 3D EXPERIENCES",
      title: "Opened only when authenticated.",
      text: "A 3D or 360° experience appears here only once an original capture has been verified and approved.",
      pending: "Awaiting verified capture",
      open: "Open the experience",
    },
    walk: {
      eyebrow: "SPATIAL SEQUENCE",
      title: "Spatial Overview",
      text: "Photographs illustrating the spatial sequence and atmosphere of this completed architectural reference.",
      textRenderings:
        "Architectural illustrations showing the spatial character within the Estate Design Guidelines.",
      step: "Step",
      of: "of",
    },
    closing: {
      title: "Experience the estate at your own pace.",
      text: "Connect with our estate team to plan your visit.",
    },
  },

  atelier: {
    eyebrow: "02 / 06 · THE CURATED FOLIO",
    stageLabel: "Architectural chapters",
    prevChapter: "Previous chapter",
    nextChapter: "Next chapter",
    disclaimer:
      "Four completed architectural references stand within The Creston Hill; owners commission their own home within the Estate Design Guidelines.",
    chapters: {
      terrain: {
        tab: "The Terrain",
        lines: ["QUIET PERMANENCE", "A LIFE APART"],
        declaration: "PRIVATE VALLEY PLOTS FRAMED BY ANCIENT RIDGES",
        body: "Conceived for those who measure luxury in stillness, horizon, and proportion. At The Creston Hill, the valley contours dictate every sightline—leaving the landscape undisturbed while placing your private sanctuary in timeless harmony with Khao Yai.",
        cta: "EXPLORE OUR PHILOSOPHY",
        alt: "Valley ridgelines and landscaped gardens across The Creston Hill",
        specs: [
          { label: "Estate Scale", value: "57 Private Land Plots" },
          { label: "Spatial Rhythm", value: "8 Low-Density Zones" },
          { label: "Setting", value: "Pak Chong, Khao Yai" },
        ],
      },
      craft: {
        tab: "Architectural Craft",
        lines: ["TIMELESS FORM", "MEASURED DETAIL"],
        declaration: "NATURAL MATERIALS · WARM PROPORTIONS · GENEROUS LIGHT",
        body: "Inspired by enduring highland estates where natural materials, warm proportions and generous glazing invite daylight across every room. Four completed architectural references — Creston I to IV — show the possibilities within The Creston Hill's design guidelines.",
        cta: "VIEW ARCHITECTURAL REFERENCES →",
        alt: "Double-height living room with timber beams opening toward the garden terrace",
        specs: [
          { label: "Materiality", value: "Natural Materials in Detail" },
          { label: "Architectural References", value: "Creston I – IV (Completed)" },
          { label: "Governance", value: "Estate Design Guidelines" },
        ],
      },
      sanctuary: {
        tab: "Private Sanctuary",
        lines: ["UNHURRIED", "VALLEY LIVING"],
        declaration: "ARCHITECTURAL FREEDOM WITHIN A GUIDED VALLEY ESTATE",
        body: "Experience the quiet stillness of a secluded valley estate: architectural freedom guided by thoughtful standards that keep every home in harmony with the landscape.",
        cta: "EXPLORE LIFESTYLE & GALLERY →",
        alt: "Saltwater pool terrace overlooking the valley lake and Khao Yai hills",
        specs: [
          { label: "Setting", value: "Mu Si, Pak Chong, Khao Yai" },
          { label: "Landscape", value: "Lake Views & Groves" },
          { label: "Architecture", value: "Your Chosen Architect" },
        ],
      },
    },
    folio: {
      eyebrow: "THE CRESTON HILL · SIGNATURE EDITIONS",
      title: "THE CURATED FOLIO",
      lead: "Three defining dimensions of the valley—from private land ownership to masterplanned stillness.",
      openLabel: "DISCOVER",
      plates: {
        land: {
          title: "LAND COLLECTION",
          declaration: "ARCHITECTURAL FREEDOM, BEGINNING WITH THE LAND",
          body: "Begin with the land itself. Fifty-seven generous valley plots across Zones A to G, offering private orientation, enduring privacy, and the freedom to commission a home shaped entirely around your family.",
          alt: "Lakeside landscape view across The Creston Hill valley",
        },
        masterplan: {
          title: "THE MASTERPLAN",
          declaration: "EIGHT ZONES SHAPED BY NATURAL ELEVATION, FACING STILL WATER",
          body: "Planned with deliberate low-density discipline: winding wooded lanes follow the ridge contours, with the valley lake as the outlook, so every parcel has room to breathe.",
          alt: "Aerial overview of the valley zones and central lake",
        },
        lifestyle: {
          title: "SANCTUARY LIVING",
          declaration: "A QUIETER RHYTHM IN THE HILLS, REMOVED FROM THE CITY'S URGENCY",
          body: "Mornings touched by highland mist, unhurried gatherings across sunlit terraces, and serene highland stillness—crafted for multi-generational permanence.",
          alt: "Warm natural-light terrace overlooking the Khao Yai greenery",
        },
      },
    },
  },

  search: {
    triggerLabel: "Search estate",
    eyebrow: "Estate Search",
    title: "Search The Creston Hill.",
    shortcutHint: "Press ESC to close",
    close: "Close search",
    placeholder: "Search Creston I–IV, land plots, masterplan zones, or Khao Yai...",
    clear: "Clear search",
    submit: "Search",
    searching: "Searching",
    categories: {
      all: "All",
      properties: "Collections",
      masterplan: "Masterplan",
      legacy: "Philosophy",
      lifestyle: "Lifestyle & Gallery",
      location: "Location",
      enquiry: "Enquiry",
    },
    suggestionsLabel: "Suggested",
    suggestions: [
      "Creston IV",
      "Land plots",
      "Masterplan zones",
      "Khao Yai location",
    ],
    estateResultsEyebrow: "Official Estate Documentation",
    estateResultsTitle: "Matching pages & references",
    estateResultsEmpty:
      "No matching estate sections found. Try searching for Creston I–IV, land plots, masterplan, or enquiry.",
    viewSection: "Open",
    googleEyebrow: "Contextual Search",
    googleTitle: "Khao Yai & estate brief",
    googleLoading: "Gathering grounded context...",
    googleIdle:
      "Submit a search query to view an estate brief and grounded Khao Yai references alongside the official pages on the left.",
    sourcesLabel: "Sources",
    queriesLabel: "Search queries",
  },

  ...account.en,
};

export default en;
