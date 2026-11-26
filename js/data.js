// All site content lives here. Projects, services and copy are fictional
// placeholders for the private demo; swap them for approved material later.

export const BRAND = 'Studio Concept';

export const SECTORS = {
  hospitality: { label: 'Hotels & resorts', short: 'Hospitality' },
  corporate: { label: 'Corporate & real estate', short: 'Corporate' },
  public: { label: 'Public spaces', short: 'Public' },
};

export const TYPES = {
  sculpture: 'Sculpture',
  installation: 'Installation',
  interactive: 'Interactive',
  landscape: 'Landscape',
};

// img: base name in /img, files exist as <name>-<w>.webp for the listed widths
export const PROJECTS = [
  {
    slug: 'luxury-hotel-lobby',
    title: 'Luxury Hotel Lobby',
    work: 'Undertow',
    sector: 'hospitality',
    type: 'sculpture',
    year: '2025',
    scale: 'Lobby, double height',
    img: { name: 'lobby', w: [900, 1800], ratio: '3/4' },
    gallery: [
      { name: 'lobby-2', w: [800, 1400], ratio: '3/4' },
      { name: 'lobby-3', w: [800, 1400], ratio: '3/2' },
    ],
    lede: 'A polished steel form that turns the arrival hall of a coastal hotel into a slow, silver wave.',
    concept:
      'Guests arrive after long journeys. We wanted the first thing they see to slow them down. Undertow borrows the curl of a breaking wave and holds it in mirror-polished steel, so the sculpture quietly reflects the lobby, the light and the people moving through it.',
    materials: ['Stainless steel', 'Bronze', 'Stone'],
    outcome:
      'The piece anchors the double-height lobby and gives the hotel a signature image for arrivals. It was fabricated in twelve sections and assembled overnight without closing the front desk.',
  },
  {
    slug: 'corporate-atrium-sculpture',
    title: 'Corporate Atrium Sculpture',
    work: 'Gold Thread',
    sector: 'corporate',
    type: 'sculpture',
    year: '2024',
    scale: 'Six-storey atrium',
    img: { name: 'atrium', w: [900, 1800], ratio: '3/2' },
    gallery: [
      { name: 'atrium-2', w: [800, 1400], ratio: '3/2' },
      { name: 'atrium-3', w: [800, 1400], ratio: '4/5' },
    ],
    lede: 'Suspended ribbons of brushed metal that tie six floors of a headquarters atrium together.',
    concept:
      'The building had a vast atrium and no centre. Gold Thread draws a single continuous line through the void, rising past every floor, so each team sees the same work from a different angle.',
    materials: ['Composites', 'Bronze', 'Steel'],
    outcome:
      'Lightweight composite ribbons kept the structural load within the existing roof, and the atrium became the backdrop for the company’s all-hands and client events.',
  },
  {
    slug: 'urban-landmark',
    title: 'Urban Landmark',
    work: 'Open Ring',
    sector: 'public',
    type: 'sculpture',
    year: '2024',
    scale: 'Civic plaza, 9 m',
    img: { name: 'landmark', w: [900, 1800], ratio: '3/2' },
    gallery: [
      { name: 'landmark-2', w: [800, 1400], ratio: '4/5' },
      { name: 'landmark-3', w: [800, 1400], ratio: '4/5' },
    ],
    lede: 'A perforated steel ring for a new civic square, designed to be walked under, through and around.',
    concept:
      'A landmark should be a meeting point before it is a monument. Open Ring frames the sky and the surrounding facades, and its lattice throws moving shadows across the paving through the day.',
    materials: ['Steel', 'Stone', 'Composites'],
    outcome:
      'The plaza now has a natural gathering point and a recognisable shape for wayfinding. Public workshops during design shaped the pattern of the perforations.',
  },
  {
    slug: 'recycled-material-installation',
    title: 'Recycled Material Installation',
    work: 'Second Life',
    sector: 'corporate',
    type: 'installation',
    year: '2025',
    scale: 'Experience centre wall',
    img: { name: 'recycled', w: [900, 1800], ratio: '3/2' },
    gallery: [
      { name: 'recycled-2', w: [800, 1400], ratio: '16/9' },
      { name: 'recycled-3', w: [800, 1400], ratio: '3/2' },
    ],
    lede: 'Offcuts and packaging from a developer’s own sites, rebuilt as a sculptural wall.',
    concept:
      'Rather than buying new material, we collected what the client’s construction sites threw away. Second Life sorts that waste by colour and density into a relief that reads as a landscape from across the room.',
    materials: ['Recycled materials', 'Wood', 'Steel'],
    outcome:
      'Most of the installation’s mass is reclaimed material, and the work gives the sales team a tangible way to talk about the company’s commitments.',
  },
  {
    slug: 'interactive-experience-gallery',
    title: 'Interactive Experience Gallery',
    work: 'Field of Light',
    sector: 'public',
    type: 'interactive',
    year: '2023',
    scale: 'Gallery, 400 m²',
    img: { name: 'interactive', w: [900, 1800], ratio: '3/2' },
    gallery: [
      { name: 'interactive-2', w: [800, 1400], ratio: '3/4' },
      { name: 'interactive-3', w: [800, 1400], ratio: '4/3' },
    ],
    lede: 'A room of suspended light that responds to the pace and number of visitors inside it.',
    concept:
      'Field of Light treats visitors as part of the work. Sensors read movement through the room and the points of light brighten, dim and drift in response, so no two visits look the same.',
    materials: ['Composites', 'Textiles', 'Steel'],
    outcome:
      'The gallery runs as a timed-entry experience, and its control system lets the venue team change the mood for evening events without technical support.',
  },
  {
    slug: 'contemporary-garden-art',
    title: 'Contemporary Garden Art',
    work: 'Seed',
    sector: 'hospitality',
    type: 'landscape',
    year: '2025',
    scale: 'Resort garden trail',
    img: { name: 'garden', w: [900, 1800], ratio: '4/5' },
    gallery: [
      { name: 'garden-2', w: [800, 1400], ratio: '3/2' },
      { name: 'garden-3', w: [800, 1400], ratio: '3/2' },
    ],
    lede: 'A trail of sculptures through a resort garden, each shaped by the plants around it.',
    concept:
      'Seed began with a walk through the garden with the landscape team. Each piece responds to a planting zone, from a pierced bronze sphere among the grasses to kinetic forms that move in the sea breeze.',
    materials: ['Bronze', 'Stone', 'Bamboo'],
    outcome:
      'The trail gives guests a reason to explore the whole estate and has become part of the resort’s morning wellness programme.',
  },
];

export const SERVICE_GROUPS = [
  {
    id: 'strategy',
    title: 'Strategy & concept',
    img: 'studio-model',
    items: [
      ['Art strategy', 'A curatorial vision for a building or portfolio, aligned with the brand, the architecture and the people who use the space.'],
      ['Creative concept development', 'Narratives, sketches and visual studies that turn a brief into an idea worth building.'],
      ['Artwork selection & commissions', 'Sourcing existing work and commissioning new pieces from a network of artists and makers.'],
    ],
  },
  {
    id: 'make',
    title: 'Design & fabrication',
    img: 'studio-weld',
    items: [
      ['Custom fabrication', 'In-house and partner workshops for metal, stone, timber and composite work at any scale.'],
      ['Landscape sculpture', 'Outdoor pieces engineered for weather, soil and the way people move through a garden or plaza.'],
      ['Decorative architectural finishes', 'Screens, reliefs, ceilings and surfaces that make the architecture itself part of the artwork.'],
      ['Nature-inspired installations', 'Living walls, natural materials and organic forms that bring the outside in.'],
    ],
  },
  {
    id: 'experience',
    title: 'Light, space & experience',
    img: 'interactive-2',
    items: [
      ['Artistic lighting', 'Light as a medium: sculptural fixtures, projections and lighting design that completes the work.'],
      ['Interior styling', 'Objects, textiles and artwork composed so a room feels considered down to the last detail.'],
      ['Immersive digital experiences', 'Interactive rooms, responsive media and digital art that invite people to take part.'],
    ],
  },
  {
    id: 'care',
    title: 'Programmes & care',
    img: 'studio-carve',
    items: [
      ['Public & CSR art', 'Community-led and civic artworks that give back to the places our clients build in.'],
      ['Workshops & exhibitions', 'Artist talks, making sessions and curated shows for guests, staff and the public.'],
      ['Art rental & gifting', 'Rotating collections and bespoke corporate gifts drawn from our artist network.'],
      ['Installation & ongoing care', 'Rigging, installation, conservation and maintenance plans that keep every piece as intended.'],
    ],
  },
];

export const PROCESS = [
  {
    title: 'Discovery',
    img: 'studio',
    text: 'We walk the site, meet the people who use it and learn what the space needs to say.',
    gives: 'Site study, brief, budget frame',
  },
  {
    title: 'Creative concept',
    img: 'studio-model',
    text: 'Ideas are tested as sketches, mood studies and narratives until one direction clearly wins.',
    gives: 'Concept book, artist shortlist',
  },
  {
    title: '3D visualization & material planning',
    img: 'studio-maquette',
    text: 'The chosen idea is modelled in 3D and placed in the space, and materials are sampled and engineered.',
    gives: '3D visuals, samples, engineering',
  },
  {
    title: 'Production',
    img: 'studio-weld',
    text: 'Workshops fabricate, finish and test-assemble every element, with regular studio reviews.',
    gives: 'Fabrication, quality checks',
  },
  {
    title: 'On-site installation',
    img: 'install',
    text: 'Our technical team rigs and installs around the building’s schedule, often overnight.',
    gives: 'Logistics, rigging, handover',
  },
  {
    title: 'Maintenance',
    img: 'studio-carve',
    text: 'Care plans, cleaning and conservation keep the work looking the way it did on opening day.',
    gives: 'Care plan, periodic visits',
  },
];

export const MATERIALS = [
  ['Steel', 'mat-steel', 'Polished, brushed or weathered. Steel spans and cantilevers like nothing else.'],
  ['Stone', 'mat-stone', 'Marble, granite and limestone, carved for weight, permanence and touch.'],
  ['Bronze', 'mat-bronze', 'Cast and patinated by hand, warming over decades of light and handling.'],
  ['Wood', 'mat-wood', 'Steam-bent, laminated or carved from certified and reclaimed timber.'],
  ['Textiles', 'mat-textiles', 'Woven, knotted and suspended, softening acoustics as well as light.'],
  ['Bamboo', 'mat-bamboo', 'Fast-growing and flexible, ideal for organic forms and outdoor pavilions.'],
  ['Recycled materials', 'mat-recycled', 'Offcuts, cans and packaging sorted and rebuilt into new surfaces.'],
  ['Composites', 'mat-composites', 'Resins and fibre composites for light, large and weatherproof pieces.'],
];

export const PRINCIPLES = [
  ['Craftsmanship', 'Every piece is drawn, sampled and test-assembled before it leaves the workshop. We obsess over joints, finishes and the last millimetre.'],
  ['Collaboration', 'Artists, designers, architects and engineers work as one studio, alongside your architects, operators and contractors.'],
  ['Responsible design', 'We favour reclaimed and low-impact materials, design for maintenance and disassembly, and work with local makers where we can.'],
];

export const DISCIPLINES = [
  ['Artists', 'Sculptors, painters, light and media artists who give each project its voice.'],
  ['Designers', 'Interior, spatial and graphic designers who place the work in context.'],
  ['Architects', 'Architects who integrate art with structure, circulation and building codes.'],
  ['Technical specialists', 'Engineers, fabricators and riggers who make ambitious ideas buildable.'],
];

export const PROJECT_TYPES = ['Hotel or resort', 'Corporate or real estate', 'Public space', 'Art rental or gifting', 'Something else'];
