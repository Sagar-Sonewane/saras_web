export interface FounderSocialLinks {
  readonly github?: string;
  readonly linkedin?: string;
  readonly portfolio?: string;
  readonly email?: string;
}

export interface FounderProfile {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly department: string;
  readonly location: string;
  readonly image: string;
  readonly initials: string;
  readonly badge?: string;
  readonly shortBio: string;
  readonly headline: string;
  readonly bio: readonly string[];
  readonly expertise: readonly string[];
  readonly technologies: readonly string[];
  readonly professionalHighlights: readonly string[];
  readonly founderStatement: string;
  readonly socialLinks: FounderSocialLinks;
  readonly displayOrder: number;
  readonly featured: boolean;
}

/**
 * Centralized founder directory data.
 * To add another co-founder, append an entry with unique `id`, `displayOrder`,
 * and optional optimized WebP photograph under `public/images/founders/<id>.webp`.
 */
export const foundersData: readonly FounderProfile[] = [
  {
    id: 'sagar-sonewane',
    name: 'Sagar Sonewane',
    role: 'Founder & CEO',
    department: 'Leadership & Technology',
    location: 'Nagpur, Maharashtra, India',
    image: '/images/founders/sagar-sonewane.webp',
    initials: 'SS',
    shortBio: 'Building technology, empowering talent and driving innovation.',
    headline: 'Driven by curiosity. Built on vision.',
    bio: [
      'Sagar Sonewane is the Founder & CEO of SARAS Technologies, a software developer and entrepreneur driven by a passion for technology, innovation and meaningful problem-solving.',
      'With hands-on experience in full-stack development, real-time applications and artificial intelligence, he combines technical expertise with a forward-thinking approach to product development. His journey includes developing diverse software solutions, leading an award-winning hackathon team and pursuing academic research in AI agent security.',
      'Through SARAS Technologies, his vision is to help businesses embrace digital transformation while empowering aspiring developers through practical learning, mentorship and real-world engineering experiences.',
    ],
    expertise: [
      'Technology Leadership',
      'Product Development',
      'Full-Stack Engineering',
      'AI & Generative AI',
      'Real-Time Applications',
      'Innovation & Entrepreneurship',
    ],
    technologies: [
      'React.js',
      'Next.js',
      'Node.js',
      'JavaScript & TypeScript',
      'Java',
      'Python',
      'Supabase',
      'WebSocket & WebRTC',
      'Artificial Intelligence',
      'UI/UX Development',
    ],
    professionalHighlights: [
      'Led a four-person team to first place in a 24-hour hackathon among 50 participating teams.',
      'Experience building and deploying full-stack and real-time software applications.',
      'Pursuing academic research on AI agent security, Model Context Protocol, tool poisoning and indirect prompt injection.',
      'Experience in student leadership and event coordination.',
    ],
    founderStatement:
      '“Great technology isn’t just about writing better code. It’s about solving meaningful problems and creating opportunities for others to grow.”',
    socialLinks: {
      github: 'https://github.com/Sagar-Sonewane',
      linkedin: 'https://www.linkedin.com/in/sagar-sonewane',
      portfolio: 'https://sagar-sonewane-portfolio.vercel.app',
      email: 'mailto:sagarsonewane2511@gmail.com',
    },
    displayOrder: 1,
    featured: true,
  },
  {
    id: 'founder-2',
    name: 'Founder name',
    role: 'Role (Placeholder)',
    department: 'Placeholder',
    location: 'Nagpur, Maharashtra, India',
    image: '',
    initials: 'P2',
    badge: 'Placeholder',
    shortBio: 'One line about what they build or mentor (Placeholder).',
    headline: 'Headline pending confirmation.',
    bio: [
      'Founder bio will be added once confirmed before launch (Placeholder).',
    ],
    expertise: ['Engineering · Placeholder', 'Mentorship · Placeholder'],
    technologies: [],
    professionalHighlights: [],
    founderStatement: '',
    socialLinks: {},
    displayOrder: 2,
    featured: false,
  },
  {
    id: 'founder-3',
    name: 'Founder name',
    role: 'Role (Placeholder)',
    department: 'Placeholder',
    location: 'Nagpur, Maharashtra, India',
    image: '',
    initials: 'P3',
    badge: 'Placeholder',
    shortBio: 'One line about what they build or mentor (Placeholder).',
    headline: 'Headline pending confirmation.',
    bio: [
      'Founder bio will be added once confirmed before launch (Placeholder).',
    ],
    expertise: ['Design · Placeholder', 'Systems · Placeholder'],
    technologies: [],
    professionalHighlights: [],
    founderStatement: '',
    socialLinks: {},
    displayOrder: 3,
    featured: false,
  },
].sort((a, b) => a.displayOrder - b.displayOrder);
