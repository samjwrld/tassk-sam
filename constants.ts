import { Film, Calendar, Database, Cpu, TrendingUp, Layers, PenTool, Globe } from 'lucide-react';
import { NavItem, Vertical, PortfolioItem, ProcessStep, Service } from './types';

export const BRAND_NAME = "Tassk";
export const TAGLINE = "The Art of Sai Surakshith Keshava";

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Verticals', path: '/verticals' },
  { label: 'Services', path: '/services' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Contact', path: '/contact' },
];

export const SITE_IMAGES = {
  homePhilosophy: '/images/HM01.jpg',
  homePortfolioBg: '/images/HM02.jpg',
  leadershipFounder: '/images/LD01.jpg',
  leadershipDirector1: '/images/LD02.jpg',
  leadershipDirector2: '/images/LD03.jpg',
};

export const VERTICALS: Vertical[] = [
  {
    id: 'studios',
    title: 'Tassk Studios',
    description: 'Premier film production and visual storytelling that bridges narrative depth with cinematic excellence.',
    features: ['Feature Films', 'Documentaries', 'Commercial Production'],
    cta: 'Explore Studios',
    image: '/images/VR01.jpg'
  },
  {
    id: 'events',
    title: 'Tassk Events',
    description: 'Curating experiential events where logistics serve imagination. From corporate summits to luxury weddings.',
    features: ['Corporate Galas', 'Luxury Weddings', 'Large-scale Concerts'],
    cta: 'Discover Events',
    image: '/images/VR02.jpg'
  },
  {
    id: 'labs',
    title: 'Tassk Labs',
    description: 'Data-driven IT consulting and digital transformation strategies for the modern enterprise.',
    features: ['Data Analytics', 'IT Infrastructure', 'Software Solutions'],
    cta: 'Visit Labs',
    image: '/images/VR03.jpg'
  },
  {
    id: 'digital-innovations',
    title: 'Tassk Digital Innovations',
    description: 'Next-generation digital experiences, emerging tech products, and high-impact market positioning.',
    features: ['Emerging Tech Solutions', 'Digital Product Strategy', 'Interactive Experiences'],
    cta: 'Explore Innovations',
    image: '/images/VR04.jpg'
  }
];

export const SERVICES: Service[] = [
  { title: 'Film Production', description: 'End-to-end cinematic storytelling, ad films, and visual production crafted with precision and narrative depth.', icon: Film },
  { title: 'Event Management', description: 'High-impact live experiences, corporate summits, and luxury celebrations engineered down to every detail.', icon: Calendar },
  { title: 'Data Consulting', description: 'Actionable analytics and structured business intelligence that turn complex data into predictable growth.', icon: Database },
  { title: 'Digital Innovations', description: 'Next-generation digital products, interactive platforms, and emerging technology built to give brands an edge.', icon: Cpu },
  { title: 'Brand Development', description: 'Visuals and strategic positioning that demand attention, build authority, and resonate across markets.', icon: PenTool },
  { title: 'Digital Transformation', description: 'Modernizing enterprise workflows, automation layers, and digital ecosystems for sustainable scale.', icon: Globe },
];

export const PORTFOLIO: PortfolioItem[] = [
  { id: '1', title: 'The Silent Horizon', description: 'Feature film production shot across three iconic locations.', image: '/images/PF01.jpg' },
  { id: '2', title: 'Global Tech Summit', description: 'Flagship enterprise conference hosting over 3,000 industry leaders.', image: '/images/PF02.jpg' },
  { id: '3', title: 'Apex Digital Launch', description: 'Immersive digital product unveiling with interactive spatial staging.', image: '/images/PF03.jpg' },
  { id: '4', title: 'FinStream Analytics Showcase', description: 'Interactive digital transformation keynote and product reveal.', image: '/images/PF04.jpg' },
  { id: '5', title: 'Royal Heritage Wedding', description: 'Bespoke destination celebration curated with regal architectural decor.', image: '/images/PF05.jpg' },
  { id: '6', title: 'Deccan Cinema Awards', description: 'Red-carpet awards ceremony with live orchestral broadcast.', image: '/images/PF06.jpg' },
  { id: '7', title: 'Monsoon Symphony Live', description: 'Open-air arena concert featuring precision lighting and acoustics.', image: '/images/PF07.jpg' },
  { id: '8', title: 'Emerald XR Preview', description: 'Private VIP showcase of interactive digital innovation experiences.', image: '/images/PF08.jpg' },
  { id: '9', title: 'Vanguard Auto Expo', description: 'High-impact commercial pavilion and multi-vehicle stage reveal.', image: '/images/PF09.jpg' },
  { id: '10', title: 'Echoes of Telangana', description: 'Documentary production celebrating regional heritage and craft.', image: '/images/PF10.jpg' },
  { id: '11', title: 'Crown Jewels Fashion Gala', description: 'Runway production uniting couture designers and cinematic lighting.', image: '/images/PF11.jpg' },
  { id: '12', title: 'CloudNext Enterprise Forum', description: 'Executive leadership summit on AI infrastructure and cloud scale.', image: '/images/PF12.jpg' },
  { id: '13', title: 'Skyline Plaza Groundbreaking', description: 'Ceremonial launch event for a landmark commercial hub.', image: '/images/PF13.jpg' },
  { id: '14', title: 'Nocturne Brand Film', description: 'High-fashion commercial campaign filmed in anamorphic widescreen.', image: '/images/PF14.jpg' },
  { id: '15', title: 'Annual Founders Conclave', description: 'Curated roundtable and gala evening for business pioneers.', image: '/images/PF15.jpg' },
  { id: '16', title: 'Solstice Music Festival', description: 'Multi-stage weekend festival engineered for seamless crowd flow.', image: '/images/PF16.jpg' },
  { id: '17', title: 'Veridian Park Launch', description: 'Sustainable township showcase with architectural scale models.', image: '/images/PF17.jpg' },
  { id: '18', title: 'Pulse Healthcare Symposium', description: 'National medical conference with live surgical broadcast feeds.', image: '/images/PF18.jpg' },
  { id: '19', title: 'Golden Jubilee Celebration', description: 'Grand corporate milestone evening honoring fifty years of growth.', image: '/images/PF19.jpg' },
  { id: '20', title: 'Crimson Frame Short Film', description: 'Festival-selected narrative short produced by Tassk Studios.', image: '/images/PF20.jpg' },
  { id: '21', title: 'Nexus Retail Summit', description: 'Omnichannel commerce forum with custom interactive exhibition booths.', image: '/images/PF21.jpg' },
  { id: '22', title: 'Lotus Grand Reception', description: 'Intimate luxury banquet designed with floral chandelier installations.', image: '/images/PF22.jpg' },
  { id: '23', title: 'Metro Tech Park Unveiling', description: 'Investor roadshow and launch showcase for commercial IT spaces.', image: '/images/PF23.jpg' },
  { id: '24', title: 'Rhythm & Lights Concert', description: 'Synchronized stage production blending live percussion and projection mapping.', image: '/images/PF24.jpg' },
  { id: '25', title: 'Horizon Aviation Gala', description: 'Black-tie private aviation showcase hosted inside a custom hangar.', image: '/images/PF25.jpg' },
  { id: '26', title: 'Artisans of Craft Documentary', description: 'Cinematic visual essay capturing master weavers and sculptors.', image: '/images/PF26.jpg' },
  { id: '27', title: 'Quantum Data World', description: 'Global analytics expo featuring keynote stages and innovation pods.', image: '/images/PF27.jpg' },
  { id: '28', title: 'Imperial Courtyard Launch', description: 'Boutique hospitality unveiling with curated culinary experiences.', image: '/images/PF28.jpg' },
  { id: '29', title: 'Starlight Charity Ball', description: 'Philanthropic auction and formal dinner supporting community initiatives.', image: '/images/PF29.jpg' },
  { id: '30', title: 'Tassk Annual Showcase', description: 'Signature year-end anthology uniting film, events, tech, and digital innovations.', image: '/images/PF30.jpg' },
];

export const PROCESS_STEPS: ProcessStep[] = [
  { number: '01', title: 'Discovery', description: 'We begin by deeply understanding your vision, constraints, and objectives.' },
  { number: '02', title: 'Strategy', description: 'Artistic thinking meets disciplined planning. We blueprint the execution.' },
  { number: '03', title: 'Execution', description: 'Precision implementation with rigorous quality control at every stage.' },
  { number: '04', title: 'Delivery', description: 'On-time, on-budget, and exceeding expectations. The Tassk promise.' },
];