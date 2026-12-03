export type EventCategory =
  | "AI & Research"
  | "Web3 & Fintech"
  | "Partnerships & GTM"
  | "Founders & Capital"
  | "Community";

export type EventStatus = "Attended" | "Confirmed" | "Registered" | "Upcoming";

export type EventSource = "Luma" | "Eventbrite" | "Conference" | "Calendar";

export interface IndexedEvent {
  date: string;
  title: string;
  city: string;
  venue: string;
  category: EventCategory;
  source: EventSource;
  status: EventStatus;
  highlight?: boolean;
}

export interface CityPresence {
  city: string;
  count: string;
  unit?: string;
  role: string;
}

export interface ArenaWorld {
  title: string;
  events: string;
  insight: string;
  highlights: string[];
}

export interface ArenaCircle {
  title: string;
  items: { name: string; note: string }[];
}

export const EVENTS_OVERVIEW = {
  totalCatalogued: "240+",
  exactThroughDec2026: 247,
  upcomingConfirmedCount: 34,
  citiesLabel: "10+ cities",
  yearsLabel: "7+ years",
  dateRange: "Jan 2019 - Dec 2026",
  lastIndexed: "2026-12-03",
} as const;

export const LOCATION_PRESENCE: CityPresence[] = [
  { city: "Toronto", count: "50+", role: "Primary Hub (2026)" },
  { city: "Miami", count: "40+", role: "Web3 & Investor Hub" },
  { city: "Detroit", count: "30+", role: "Community Leader" },
  { city: "NYC", count: "18+", role: "Founder & Catalyst" },
  { city: "San Francisco", count: "5+", role: "Enterprise AI" },
  { city: "Hamptons", count: "4+", role: "Investor Circuit" },
  { city: "Boston", count: "2+", role: "Mass Fintech Hub" },
  { city: "Sydney", count: "NeurIPS '26", unit: "Dec 2026", role: "LP4FM Poster" },
  { city: "Monaco", count: "F1", unit: "Grand Prix", role: "International" },
  { city: "Cannes", count: "1", unit: "event", role: "Global Summit" },
];

export const ARENA_WORLDS: ArenaWorld[] = [
  {
    title: "Frontier AI & Research",
    events: "NeurIPS 2025 & 2026 (Sydney)",
    insight: "Where papers turn into systems. Close to the researchers, hackathons, and labs shipping agentic infrastructure.",
    highlights: ["The Hinton Lectures 2026", "Google Agents for Impact", "Swarm Alignment Hackathon"],
  },
  {
    title: "Partnerships & GTM",
    events: "Catalyst 2024, 2025 & 2026",
    insight: "Building with partner operators, cloud ecosystems, and GTM leaders across Toronto, NYC, Seattle, and Chicago.",
    highlights: ["Catalyst NYC & Toronto", "AWS Summit Toronto", "GTM Garage MaRS"],
  },
  {
    title: "Founder & Capital Networks",
    events: "Builder Series, DMZ & Family Offices",
    insight: "Consistent multi-year presence across founder rooms, venture demo days, and accredited investor roundtables.",
    highlights: ["Black Innovation Summit", "BFN Demo Day", "Hamptons Family Office AI"],
  },
  {
    title: "Web3, Culture & Mobility",
    events: "3x Art Basel Miami & F1 Circuit",
    insight: "Moving naturally across creative, fintech, and digital-asset communities from Toronto and Detroit to Miami and Monaco.",
    highlights: ["Blockchain Futurist 2026", "Cayman-Canada Summit", "Detroit Blockchain Collective"],
  },
];

export const ARENA_CIRCLES: ArenaCircle[] = [
  {
    title: "AI & Builder Communities",
    items: [
      { name: "Trajectory Labs & Swarm Alignment", note: "Toronto AI verification and alignment hackathons" },
      { name: "Toronto Agentics & Physical AI", note: "OneEleven, U of T, Mindstone AI, Google Cloud" },
      { name: "DMZ & Black Founders Network", note: "Black Innovation Summit, BFN Demo Day, Tech & Tax" },
      { name: "Detroit Blockchain & AI Collective", note: "30+ events across Web3, Claude Code, and builders" },
    ],
  },
  {
    title: "Partner & Industry Ecosystems",
    items: [
      { name: "Partnership Leaders (Catalyst)", note: "Chicago 2024, Seattle 2025, Toronto & NYC 2026" },
      { name: "AWS & Google Cloud", note: "AWS Summits (LA, Toronto 2024 & 2026), Agents for Impact" },
      { name: "Mass Fintech Hub", note: "2026 mentor cohort and Bentley University Bootcamp" },
      { name: "Web3 Toronto & Canada Crypto Week", note: "Blockchain Futurist 2024-2026, Monad Blitz, BitDevs" },
    ],
  },
  {
    title: "Investor & Executive Access",
    items: [
      { name: "CoinFund & BitAngels", note: "Multi-year Miami Web3 venture and angel network" },
      { name: "Family Office & Hamptons Circuit", note: "Healthcare AI Family Office Forum, Legacy series" },
      { name: "Tavern & Builder Series NYC", note: "Application-only founder cohorts and monthly mixers" },
      { name: "Health Board Advisors", note: "Healthcare and AI executive mastermind member" },
    ],
  },
];

export const ARENA_MEANINGS = [
  {
    title: "Cross-Cultural Fluency",
    body: "Comfortable with researchers, enterprise operators, investors, artists, and founders. Translates cleanly between rooms that rarely overlap.",
  },
  {
    title: "Early Adopter Pattern",
    body: "Attending AI engineering events since February 2023 and agentic systems hackathons throughout 2026. Shows up early where shifts happen.",
  },
  {
    title: "Relationship Over Transaction",
    body: "Same core communities for 3+ years: Partnership Leaders, Detroit Blockchain Collective, Web3 Toronto, and Builder Series NYC.",
  },
  {
    title: "Toronto Surge + Global Reach",
    body: "Expanded to 50+ Toronto events in 2026 across AI safety, hackathons, and GTM builders, heading into NeurIPS 2026 in Sydney.",
  },
];

/**
 * Verified 2026 indexed events (Feb - Nov 2026) compiled from Luma, Eventbrite,
 * and calendar/email confirmations. Employer-internal meetings are excluded.
 */
export const INDEXED_2026_EVENTS: IndexedEvent[] = [
  { date: "2026-11-30", title: "Grok Bot Hackathon Toronto", city: "Toronto", venue: "800 Bay St", category: "AI & Research", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-11-27", title: "After AGI: What Might a Good Outcome for Humanity Look Like?", city: "Toronto", venue: "Jackman Humanities Building, U of T", category: "AI & Research", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-11-27", title: "Ecosystem Connects: AI and Beyond (TPL AI Summit Kick-Off)", city: "Toronto", venue: "Toronto Reference Library", category: "Community", source: "Luma", status: "Confirmed" },
  { date: "2026-11-21", title: "Toronto Tech Community Coffee Meetup", city: "Toronto", venue: "10 DEAN Waverley", category: "Community", source: "Luma", status: "Attended" },
  { date: "2026-11-20", title: "Builders Dinner 1", city: "Toronto", venue: "LOCAL Public Eatery Adelaide", category: "Founders & Capital", source: "Luma", status: "Confirmed" },
  { date: "2026-11-19", title: "Builders & Bubble Tea Canada", city: "Toronto", venue: "225 King St W", category: "Community", source: "Luma", status: "Confirmed" },
  { date: "2026-11-18", title: "AI & Cloud Security: Trends, Careers & Connections", city: "Toronto", venue: "67 Front St E", category: "AI & Research", source: "Luma", status: "Confirmed" },
  { date: "2026-11-17", title: "Tech & Tax: Fuelling Canadian Innovation", city: "Toronto", venue: "DMZ, 10 Dundas St E", category: "Founders & Capital", source: "Luma", status: "Attended", highlight: true },
  { date: "2026-11-14", title: "The Money Shift: Crypto, AI & The Future of Money", city: "Toronto", venue: "Centre for Social Innovation", category: "Web3 & Fintech", source: "Eventbrite", status: "Confirmed" },
  { date: "2026-11-11", title: "Toronto Physical AI Workshop & Meetup (Nebius x Voxel51)", city: "Toronto", venue: "University of Toronto Conference Centre", category: "AI & Research", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-11-10", title: "Toronto Agentics Foundation Meetup", city: "Toronto", venue: "OneEleven, 325 Front St W", category: "AI & Research", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-11-09", title: "The Hinton Lectures 2026", city: "Toronto", venue: "John W. H. Bassett Theatre", category: "AI & Research", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-11-08", title: "Toronto Event Generator In-Person Meetup", city: "Toronto", venue: "Danu Social House", category: "Community", source: "Luma", status: "Confirmed" },
  { date: "2026-11-06", title: "Swarm Alignment Hackathon Toronto", city: "Toronto", venue: "Trajectory Labs, 30 Adelaide St E", category: "AI & Research", source: "Luma", status: "Attended", highlight: true },
  { date: "2026-11-06", title: "Toronto VibeStation (Superteam Canada)", city: "Toronto", venue: "The Rostie Group, 207 Queens Quay W", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-11-03", title: "LLM-Enabled Formal Software Verification", city: "Toronto", venue: "Trajectory Labs, 30 Adelaide St E", category: "AI & Research", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-10-30", title: "OMNI PULSE TECH 2026: Technology, Industry & Opportunity", city: "Toronto", venue: "Barrett Centre for Technology Innovation", category: "AI & Research", source: "Eventbrite", status: "Confirmed" },
  { date: "2026-10-29", title: "The GTM Garage: Builders Live in Toronto", city: "Toronto", venue: "MaRS Waterfront", category: "Partnerships & GTM", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-10-28", title: "Black Innovation Summit 2026", city: "Toronto", venue: "40 King St W (DMZ HQ)", category: "Founders & Capital", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-10-28", title: "Tech Basketball Run #52", city: "Toronto", venue: "371 Bloor St W", category: "Community", source: "Luma", status: "Confirmed" },
  { date: "2026-10-26", title: "Pitch Night & Meetup: MLVC x Rootly AI", city: "Toronto", venue: "366 Adelaide St W", category: "Founders & Capital", source: "Luma", status: "Confirmed" },
  { date: "2026-10-20", title: "Google Cloud Agents for Impact Hackathon", city: "Toronto", venue: "The Opera House", category: "AI & Research", source: "Conference", status: "Attended", highlight: true },
  { date: "2026-10-13", title: "Mindstone Toronto October AI Meetup", city: "Toronto", venue: "St. Paul's Bloor Street", category: "AI & Research", source: "Luma", status: "Confirmed" },
  { date: "2026-10-07", title: "SecTor 2026 (Business Pass)", city: "Toronto", venue: "Metro Toronto Convention Centre", category: "AI & Research", source: "Conference", status: "Confirmed", highlight: true },
  { date: "2026-10-06", title: "BitDevs Toronto", city: "Toronto", venue: "600 Bay St", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-10-02", title: "BFN Demo Day: The Fifth Chapter", city: "Toronto", venue: "89 Chestnut St (Black Founders Network)", category: "Founders & Capital", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-09-29", title: "Builders & Brews Toronto", city: "Toronto", venue: "Propeller Coffee Co.", category: "Community", source: "Luma", status: "Confirmed" },
  { date: "2026-09-22", title: "The Cue Lounge: Elevate Festival After Party", city: "Toronto", venue: "Rivoli Toronto", category: "Founders & Capital", source: "Luma", status: "Confirmed" },
  { date: "2026-08-27", title: "Healthcare Family Office Leadership in AI Innovation", city: "Hamptons", venue: "Sirene Hamptons, Southampton NY", category: "Founders & Capital", source: "Luma", status: "Attended", highlight: true },
  { date: "2026-08-25", title: "Partnership Leaders Catalyst 26 NYC", city: "NYC", venue: "333 Adams St, Brooklyn NY", category: "Partnerships & GTM", source: "Conference", status: "Attended", highlight: true },
  { date: "2026-08-25", title: "After Hours at Catalyst 26 (Hosted by ZINFI)", city: "NYC", venue: "Sound + Fury Brewery, Brooklyn NY", category: "Partnerships & GTM", source: "Luma", status: "Confirmed" },
  { date: "2026-07-25", title: "Monad Blitz Toronto: One-Day Hackathon", city: "Toronto", venue: "325 Front St W", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-07-22", title: "Agentic Commerce Workshop by Agnic.AI", city: "Toronto", venue: "Futurist Conference, Rebel", category: "AI & Research", source: "Luma", status: "Confirmed" },
  { date: "2026-07-22", title: "New Friendship Tech Toronto", city: "Toronto", venue: "80 Blue Jays Way", category: "Community", source: "Luma", status: "Confirmed" },
  { date: "2026-07-21", title: "2026 Blockchain Futurist Conference Toronto", city: "Toronto", venue: "Rebel Entertainment Complex", category: "Web3 & Fintech", source: "Eventbrite", status: "Attended", highlight: true },
  { date: "2026-07-21", title: "Agentic Day Canada: AI Infrastructure & Investment Summit", city: "Toronto", venue: "Rebel, Canada Crypto Week", category: "AI & Research", source: "Luma", status: "Confirmed", highlight: true },
  { date: "2026-07-21", title: "The Cayman-Canada Summit", city: "Toronto", venue: "100 Queens Quay East", category: "Founders & Capital", source: "Luma", status: "Attended", highlight: true },
  { date: "2026-07-21", title: "Institutional DeFi Connect: Toronto Edition", city: "Toronto", venue: "Harriet's Rooftop", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-07-20", title: "CryptoMonday Toronto & Proof of Buckets (Canada Crypto Week)", city: "Toronto", venue: "Mattamy Athletic Centre / King St W", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-07-15", title: "Michigan Day of Action", city: "Detroit", venue: "519 E Jefferson Ave", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-06-26", title: "The Back Room (Detroit Blockchain Collective)", city: "Detroit", venue: "Experience Zuzu, Woodward Ave", category: "Web3 & Fintech", source: "Luma", status: "Attended" },
  { date: "2026-06-03", title: "AWS Summit Toronto 2026 & Rootly AI / Tailscale / ClickHouse Social", city: "Toronto", venue: "Metro Toronto Convention Centre / Rec Room", category: "Partnerships & GTM", source: "Conference", status: "Attended", highlight: true },
  { date: "2026-05-14", title: "Crypto Connect with Shanelle Jackson", city: "Detroit", venue: "237 Joseph Campau Ave", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-04-16", title: "ClawCon Michigan & Crypto Connect AI Coding", city: "Detroit", venue: "Crisler Center (Ann Arbor) / 225 Speakeasy", category: "AI & Research", source: "Luma", status: "Confirmed" },
  { date: "2026-04-07", title: "Partnership Leaders Catalyst Summit Toronto", city: "Toronto", venue: "BDC, 81 Bay St", category: "Partnerships & GTM", source: "Conference", status: "Attended", highlight: true },
  { date: "2026-04-01", title: "Mass Fintech Hub Bootcamp @ Bentley University", city: "Boston", venue: "Bentley University, Waltham MA", category: "Web3 & Fintech", source: "Luma", status: "Attended", highlight: true },
  { date: "2026-03-25", title: "Blockchain 101 at Wayne State University", city: "Detroit", venue: "McGregor Memorial Conference Center", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-03-12", title: "Real World Assets (RWA) On Chain", city: "Detroit", venue: "Bamboo Midtown", category: "Web3 & Fintech", source: "Luma", status: "Confirmed" },
  { date: "2026-03-11", title: "Detroit: Claude Code for Developers", city: "Detroit", venue: "RIVET Work, Broadway St", category: "AI & Research", source: "Luma", status: "Confirmed" },
  { date: "2026-02-25", title: "Startup Detroit Happy Hours", city: "Detroit", venue: "The Brakeman", category: "Founders & Capital", source: "Eventbrite", status: "Confirmed" },
  { date: "2026-02-20", title: "The Signature Event & Brickell Skyline Soiree", city: "Miami", venue: "500 Brickell Ave", category: "Founders & Capital", source: "Luma", status: "Attended", highlight: true },
  { date: "2026-02-13", title: "AI Agents Waterloo Voice Hackathon", city: "Waterloo", venue: "165 King St W, Kitchener ON", category: "AI & Research", source: "Luma", status: "Confirmed" },
  { date: "2026-02-05", title: "v0 Prompt to Production & Web3 Builders Mixer", city: "Detroit", venue: "461 Burroughs St / Atwater Brewery", category: "AI & Research", source: "Luma", status: "Attended" },
];

/**
 * Confirmed upcoming events (Dec 2026), kept strictly separate
 * from past attendance counts until completed.
 */
export const UPCOMING_CONFIRMED_EVENTS: IndexedEvent[] = [
  { date: "2026-12-05", title: "Frontier AI @ Sydney Workshop", city: "Sydney", venue: "University of Sydney", category: "AI & Research", source: "Luma", status: "Upcoming" },
  { date: "2026-12-06", title: "NeurIPS 2026 Main Conference & Workshops (Dec 6-12)", city: "Sydney", venue: "ICC Sydney, Australia", category: "AI & Research", source: "Conference", status: "Upcoming", highlight: true },
  { date: "2026-12-07", title: "The State of Frontier AI Evaluation and Red Teaming", city: "Sydney", venue: "Rydges World Square, Sydney", category: "AI & Research", source: "Luma", status: "Upcoming" },
  { date: "2026-12-08", title: "Atlassian AI Talks: Sydney & Latent Space Drinks on the Harbour", city: "Sydney", venue: "Sydney CBD / Jones Bay Wharf", category: "Partnerships & GTM", source: "Luma", status: "Upcoming" },
  { date: "2026-12-08", title: "AI Infra Builders Social (SGLang + OCI) & i14 Sydney Workshop", city: "Sydney", venue: "ICC Sydney / 2 Market St", category: "AI & Research", source: "Luma", status: "Upcoming" },
  { date: "2026-12-09", title: "The Human Context of AI & Under the Southern Sky Founders' Night", city: "Sydney", venue: "Australian National Maritime Museum", category: "Founders & Capital", source: "Luma", status: "Upcoming" },
  { date: "2026-12-09", title: "Vinci Catalyst, Constellation Happy Hour & AMD After Party", city: "Sydney", venue: "Darling Harbour / Sofitel", category: "AI & Research", source: "Luma", status: "Upcoming" },
  { date: "2026-12-10", title: "AI Building AI: Yoshua Bengio in Conversation", city: "Sydney", venue: "Sydney Nanoscience Hub, U of Sydney", category: "AI & Research", source: "Luma", status: "Upcoming", highlight: true },
  { date: "2026-12-10", title: "AWS Trainium Frontier Results, Unfiltered AI & On-Device AI Rooftop", city: "Sydney", venue: "Darling Harbour / W Sydney / Pyrmont", category: "AI & Research", source: "Luma", status: "Upcoming" },
  { date: "2026-12-11", title: "Morning Run at Bondi Beach (G-Research)", city: "Sydney", venue: "Harrys Bondi, Bondi Beach", category: "Community", source: "Luma", status: "Upcoming" },
  { date: "2026-12-12", title: "NeurIPS 2026 LP4FM Workshop Poster Session (#114)", city: "Sydney", venue: "ICC Sydney", category: "AI & Research", source: "Conference", status: "Upcoming", highlight: true },
  { date: "2026-12-19", title: "Enterprise AI Summit Toronto 2026 & Toronto Tech Coffee Meetup", city: "Toronto", venue: "MTCC / 10 DEAN Waverley", category: "Partnerships & GTM", source: "Luma", status: "Upcoming" },
];
