

const P = (n: string) => `/images/projects/${n}.webp`;

export const contact = {
  email: "enquiry.beyondspaces@gmail.com",
  phoneDisplay: "+91 79846 43502",
  phoneHref: "tel:+917984643502",
  whatsapp: "https://wa.me/917984643502",
  timeZone: "Asia/Kolkata",
  social: {
    instagram: "#", // TODO
  },
};

export const hero = {
  image: P("hero-living"),
  alt: "A cream living room with a curved sofa, a sculpted table and an arched doorway",
  /** rooms that flick inside the monogram while the loader counts to 100 */
  loaderImages: ["1-1", "10-4", "12-2", "2-3", "23", "3-4", "5-3", "7-2", "16"].map(P),
  about: "An interior & spatial design practice led by Krupa Shah — rooms, objects and everything between.",
};

/** Selected Work, in order. Photographs only: the gallery doesn't name the rooms. */
export const work: string[] = [
  "23",
  "12-2",
  "25",
  "1-3",
  "16",
  "20",
  "22",
  "11-1",
  "10-4",
  "3-4",
  "14",
  "6",
  "5-3",
  "7-2",
  "18",
  "3-3",
  "2-3",
  "1-1",
  "21",
  "6-3",
  "5",
  "7-3",
  "8-2",
].map(P);

/** The reasons offered in the enquiry form, and the drawer title each one sets. */
export const enquiryReasons = {
  "General Enquiry": "Start a conversation",
  "Interior & Spatial Design": "Discuss your project",
  "Turnkey Project": "Discuss your project",
  "3D Visualisation": "Discuss your project",
  "Project Management": "Discuss your project",
  "Bespoke Procurement": "Enquire for procurement",
  Exports: "Enquire for exports",
  Collaboration: "Let's collaborate",
} as const;
export type EnquiryReason = keyof typeof enquiryReasons;

export type Service = { name: string; body: string; image: string; reason: EnquiryReason };
export const services: Service[] = [
  {
    name: "Interior design",
    body: "Thoughtful interiors shaped around the way people live, work and experience spaces.",
    image: P("5-3"),
    reason: "Interior & Spatial Design",
  },
  {
    name: "Spatial design",
    body: "Planning and shaping environments with a focus on flow, function and architectural character.",
    image: P("18"),
    reason: "Interior & Spatial Design",
  },
  {
    name: "Turnkey solutions",
    body: "From concept to completion, bringing design, materials, vendors and execution together.",
    image: P("1-1"),
    reason: "Turnkey Project",
  },
  {
    name: "3D visualisation",
    body: "Translating design concepts into detailed visual experiences before execution.",
    image: P("3d-sketch"),
    reason: "3D Visualisation",
  },
  {
    name: "Project management",
    body: "Coordinating people, materials, timelines and execution to maintain design intent throughout the project.",
    image: "/images/placeholders/project-management.webp",
    reason: "Project Management",
  },
];

export type Offering = { title: string; body: string; image: string; alt: string; link: string; reason: EnquiryReason };
export const offerings: Offering[] = [
  {
    title: "Bespoke procurement",
    body: "Curated furniture, furnishings, lighting and objects, thoughtfully sourced to complement each space.",
    image: "/images/placeholders/procurement-armchair.webp",
    alt: "A walnut armchair with an indigo seat beside a turned-wood stool",
    link: "Enquire for procurement",
    reason: "Bespoke Procurement",
  },
  {
    title: "Global exports",
    body: "Indian craftsmanship, textiles and thoughtfully designed products, brought to homes in international markets.",
    image: "/images/placeholders/exports.webp",
    alt: "Hand block-printing a textile",
    link: "Enquire for exports",
    reason: "Exports",
  },
  {
    title: "Artist collaborations",
    body: "Working with independent artists, makers and craftspeople to create distinctive, meaningful elements for spaces.",
    image: P("10-4"),
    alt: "A hand-painted mural above an upholstered headboard",
    link: "Let's collaborate",
    reason: "Collaboration",
  },
];

/** Placeholder names and words until the client sends real ones. `film` makes the mark playable. */
export type Testimonial = { name: string; role: string; quote: string; image: string; film?: string };
const T = (n: string) => `/images/testimonials/${n}`;
export const testimonials: Testimonial[] = [
  {
    name: "Jane Doe",
    role: "Homeowner · Residence, Mumbai",
    image: T("jane.webp"),
    film: T("jane-film.mp4"),
    quote: "She understood how we live before she drew a single line. The house finally feels like us.",
  },
  {
    name: "John Doe",
    role: "Founder, Doe & Co. · Workplace, Pune",
    image: T("john.webp"),
    quote: "Our office went from a floor plate to a place people choose to come to. Calm, clear and on time.",
  },
  {
    name: "Rahul Mehta",
    role: "General Manager, The Grand Bay · Hospitality",
    image: T("rahul.webp"),
    film: T("rahul-film.mp4"),
    quote: "Every vendor, every drawing, every site visit handled. We walked into a finished restaurant.",
  },
  {
    name: "Ananya Rao",
    role: "Artist · Collaboration",
    image: T("ananya.webp"),
    quote: "Working with Krupa felt like being part of the room from the start, not an afterthought on a wall.",
  },
  {
    name: "Michael Chen",
    role: "Director, Chen Interiors · Exports, Singapore",
    image: T("michael.webp"),
    quote: "The pieces arrived exactly as promised: beautifully made, carefully packed and true to every sample.",
  },
  {
    name: "Sara Khan",
    role: "Homeowner · Residence, Ahmedabad",
    image: T("sara.webp"),
    film: T("sara-film.mp4"),
    quote: "Calm and completely involved, from the first meeting to the day she handed us the keys.",
  },
  {
    name: "David Smith",
    role: "Partner, Smith & Hale · Retail, Bengaluru",
    image: T("david.webp"),
    quote: "She found the furniture, the light and the craft we could never have sourced on our own.",
  },
];

export const invite = {
  capsuleImages: [P("hero-bedroom"), P("1-3"), P("8-2"), P("23"), P("5-3")],
  routes: [
    { label: "A design project", reason: "Interior & Spatial Design" },
    { label: "Bespoke procurement", reason: "Bespoke Procurement" },
    { label: "Exports", reason: "Exports" },
    { label: "An artist collaboration", reason: "Collaboration" },
  ] satisfies { label: string; reason: EnquiryReason }[],
};

export const footer = {
  lensImages: [P("hero-bedroom"), P("23"), P("25"), P("8-2"), P("16")],
  line: "An interior and spatial design practice, led by Krupa Shah.",
  enquire: [
    { label: "Projects", reason: "Interior & Spatial Design" },
    { label: "Procurement", reason: "Bespoke Procurement" },
    { label: "Global exports", reason: "Exports" },
    { label: "Collaborations", reason: "Collaboration" },
  ] satisfies { label: string; reason: EnquiryReason }[],
};

export const story = {
  lensImages: [P("hero-bedroom"), P("23"), P("8-2"), P("1-1"), P("5")],
  heading: ["Built on experience.", "Driven by purpose."],
  meta: ["Krupa Shah", "Founder, Beyond Spaces", "15+ years"],
  lead: ["I don't just design spaces.", "I understand what it takes to bring them to life."],
  body: [
    "Fifteen years in architecture and interiors have taken me from grassroots projects to large-scale assignments, from design studios to construction sites, and from learning under inspiring mentors to leading projects of my own.",
    "Good design goes beyond drawings. It takes clarity, coordination and ownership, so I stay involved from the first conversation to the final handover.",
  ],
  chapter: "Design is never a one-person journey.",
  chapterBody: [
    "Clients, architects, consultants, craftsmen and vendors all bring a space to life. My role is to bring these people together, align the vision and make it happen. Even in an AI-driven world, it is people who give spaces their character.",
  ],
  signature: { name: "Krupa Shah", role: "Founder, Beyond Spaces" },
};

/** The menu, in order. `studio` scrolls to the end of the hero where the About line is lit. */
export const sections = [
  { id: "studio", label: "About" },
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
  { id: "voices", label: "Clients" },
] as const;
/** The footer's Explore column: the menu plus the offerings, under their on-page heading. */
export const footerSections = [
  ...sections.slice(0, 3),
  { id: "offerings", label: "Beyond design" },
  ...sections.slice(3),
] as const;
export type SectionId = (typeof footerSections)[number]["id"] | "top";

/** 404: rooms whose names roll through the band, each with its photograph in the monogram. The reel lands on "404". */
export const notFound = {
  rooms: [
    ["Living", "23"],
    ["Bedroom", "12-2"],
    ["Kitchen", "25"],
    ["Dining", "14"],
    ["Kids' room", "16"],
    ["Lounge", "5-3"],
    ["Guest room", "7-2"],
    ["Hallway", "22"],
    ["Master bedroom", "10-4"],
    ["Breakfast bar", "3-4"],
    ["Family room", "1-1"],
    ["Suite", "2-3"],
  ].map(([name, n]) => ({ name, image: P(n) })),
  rounds: 3,
};
