

const P = (n: string) => `/images/projects/${n}.webp`;

export const contact = {
  email: "hello@beyondspaces.in",
  phoneDisplay: "+91 98765 43212",
  phoneHref: "tel:+919876543212",
  whatsapp: "https://wa.me/919876543212",
  address: "Studio address, City", // TODO: client to supply
  timeZone: "Asia/Kolkata",
  social: {
    instagram: "#", // TODO
    linkedin: "#", // TODO
    pinterest: "#", // TODO
  },
};

export const hero = {
  image: P("hero-bedroom"),
  alt: "A calm bedroom in warm ivory, with a gloss wardrobe, a gallery of framed prints and soft cove lighting",
  /** rooms that flick inside the monogram while the loader counts to 100 */
  loaderImages: ["1-1", "10-4", "12-2", "2-3", "23", "3-4", "5-3", "7-2", "16"].map(P),
  about: "An interior & spatial design studio led by Krupa Shah — rooms, objects and everything between.",
};

export type WorkItem = { src: string; category: string };
export const work: WorkItem[] = [
  { src: P("23"), category: "Living" },
  { src: P("12-2"), category: "Bedroom" },
  { src: P("25"), category: "Kitchen" },
  { src: P("1-3"), category: "Dining" },
  { src: P("16"), category: "Kids' room" },
  { src: P("3-3"), category: "Foyer" },
  { src: P("22"), category: "Living" },
  { src: P("11-1"), category: "Bedroom" },
  { src: P("6-3"), category: "Entrance" },
  { src: P("7-2"), category: "Bedroom" },
  { src: P("14"), category: "Dining" },
  { src: P("6"), category: "Wardrobe" },
];

/** The reasons offered in the enquiry form, and the drawer title each one sets. */
export const enquiryReasons = {
  "General Enquiry": "Start a conversation",
  "Interior & Spatial Design": "Discuss your project",
  "Turnkey Project": "Discuss your project",
  "3D Design": "Discuss your project",
  "Project Management": "Discuss your project",
  "Bespoke Procurement": "Enquire for procurement",
  Exports: "Enquire for exports",
  Collaboration: "Let's collaborate",
} as const;
export type EnquiryReason = keyof typeof enquiryReasons;

export type Service = { name: string; image: string; reason: EnquiryReason };
export const services: Service[] = [
  { name: "Interior design", image: P("5-3"), reason: "Interior & Spatial Design" },
  { name: "Spatial design", image: P("18"), reason: "Interior & Spatial Design" },
  { name: "Turnkey solutions", image: P("1-1"), reason: "Turnkey Project" },
  { name: "3D design", image: P("3d-sketch"), reason: "3D Design" },
  { name: "Project management", image: "/images/placeholders/project-management.webp", reason: "Project Management" },
];

export type Offering = { title: string; body: string; image: string; alt: string; link: string; reason: EnquiryReason };
export const offerings: Offering[] = [
  {
    title: "Bespoke procurement",
    body: "Furniture, art and styling, sourced and placed with care for each project.",
    image: "/images/placeholders/bespoke-procurement.webp",
    alt: "A curated selection of furniture, lighting and objects",
    link: "Enquire for procurement",
    reason: "Bespoke Procurement",
  },
  {
    title: "Exports",
    body: "Furniture, soft furnishings and handicrafts, crafted in India for homes abroad.",
    image: "/images/placeholders/exports.webp",
    alt: "Hand block-printing a textile",
    link: "Enquire for exports",
    reason: "Exports",
  },
  {
    title: "Artist collaborations",
    body: "Site-specific work made together with artists, shaped around each space.",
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
  line: "An interior and spatial design studio, led by Krupa Shah.",
  enquire: [
    { label: "Projects", reason: "Interior & Spatial Design" },
    { label: "Procurement", reason: "Bespoke Procurement" },
    { label: "Exports", reason: "Exports" },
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

/** In-page sections. `studio` scrolls to the end of the hero where the About line is lit. */
export const sections = [
  { id: "studio", label: "Studio" },
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "offerings", label: "Offerings" },
] as const;
export type SectionId = (typeof sections)[number]["id"] | "top";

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
