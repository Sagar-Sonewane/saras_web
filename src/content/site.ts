export interface AccentHeadline {
  readonly before: string;
  readonly accent: string;
  readonly after: string;
}

export interface NavLinkItem {
  readonly label: string;
  readonly href: string;
}

export interface ServiceItem {
  readonly id: 'web' | 'mobile' | 'ai';
  readonly title: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly demoLabel: string;
  readonly demoSummary: string;
}

export interface ServicesDemoContent {
  readonly badge: string;
  readonly browser: {
    readonly url: string;
    readonly headline: string;
    readonly lines: readonly string[];
    readonly cta: string;
  };
  readonly phone: {
    readonly time: string;
    readonly title: string;
    readonly status: string;
    readonly cards: readonly {
      readonly label: string;
      readonly meta: string;
    }[];
  };
  readonly chat: {
    readonly userMessage: string;
    readonly botMessage: string;
    readonly status: string;
  };
}

export interface ProcessStep {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly checkLabel: string;
}

export interface WorkItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly badge: string;
  readonly status: string;
}

export interface TeamMember {
  readonly id: string;
  readonly initials: string;
  readonly name: string;
  readonly badge: string;
  readonly role: string;
  readonly note: string;
}

export interface SiteContent {
  readonly a11y: {
    readonly skipToContent: string;
    readonly primaryNavLabel: string;
    readonly footerNavLabel: string;
    readonly sphereCanvasLabel: string;
  };
  readonly meta: {
    readonly title: string;
    readonly description: string;
  };
  readonly global: {
    readonly company: string;
    readonly wordmark: string;
    readonly tagline: string;
    readonly location: string;
    readonly locationShort: string;
    readonly email: string;
    readonly formEndpoint: string;
    readonly siteUrl: string;
  };
  readonly nav: {
    readonly links: readonly NavLinkItem[];
    readonly copyEmail: string;
    readonly copiedEmail: string;
    readonly menuOpen: string;
    readonly menuClose: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly headline: AccentHeadline;
    readonly sub: string;
    readonly primaryCta: NavLinkItem;
    readonly secondaryCta: NavLinkItem;
    readonly cursorHint: string;
    readonly marquee: readonly string[];
  };
  readonly services: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly items: readonly ServiceItem[];
    readonly demos: ServicesDemoContent;
    readonly alsoAvailableLabel: string;
    readonly alsoAvailable: string;
  };
  readonly process: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly steps: readonly ProcessStep[];
    readonly demo: {
      readonly label: string;
      readonly title: string;
    };
  };
  readonly academy: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly intro: string;
    readonly domainsLabel: string;
    readonly domains: readonly string[];
    readonly programLabel: string;
    readonly programSteps: readonly string[];
    readonly codeReview: {
      readonly badge: string;
      readonly title: string;
      readonly filename: string;
      readonly diffLines: readonly {
        readonly type: 'ctx' | 'del' | 'add';
        readonly lineNo: string;
        readonly code: string;
      }[];
      readonly mentorLabel: string;
      readonly comment: string;
    };
    readonly certificate: {
      readonly badge: string;
      readonly heading: string;
      readonly nameLabel: string;
      readonly nameValue: string;
      readonly domainLabel: string;
      readonly domainValue: string;
      readonly durationLabel: string;
      readonly durationValue: string;
      readonly idLabel: string;
      readonly idValue: string;
      readonly verificationNote: string;
      readonly disclaimer: string;
    };
    readonly cta: NavLinkItem;
  };
  readonly work: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly intro: string;
    readonly items: readonly WorkItem[];
  };
  readonly team: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly placeholderNote: string;
    readonly members: readonly TeamMember[];
  };
  readonly contact: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly sub: string;
    readonly copyEmailLabel: string;
    readonly form: {
      readonly nameLabel: string;
      readonly namePlaceholder: string;
      readonly emailLabel: string;
      readonly emailPlaceholder: string;
      readonly intentLabel: string;
      readonly intentOptions: readonly string[];
      readonly messageLabel: string;
      readonly messagePlaceholder: string;
      readonly honeypotLabel: string;
      readonly submitLabel: string;
      readonly submittingLabel: string;
      readonly privacyNote: string;
      readonly successMessage: string;
      readonly errorMessage: string;
      readonly unconfiguredMessage: string;
      readonly validation: {
        readonly nameRequired: string;
        readonly emailInvalid: string;
        readonly messageRequired: string;
      };
    };
  };
  readonly footer: {
    readonly tagline: string;
    readonly location: string;
    readonly copyright: string;
    readonly madeIn: string;
    readonly links: readonly NavLinkItem[];
  };
}

export const siteContent: SiteContent = {
  a11y: {
    skipToContent: 'Skip to main content',
    primaryNavLabel: 'Primary navigation',
    footerNavLabel: 'Legal links',
    sphereCanvasLabel: 'Decorative interactive particle sphere',
  },
  meta: {
    title: 'SARAS Technologies — Web, Mobile & AI Studio in Nagpur',
    description:
      'SARAS Technologies builds websites, mobile apps and AI tools for businesses, and runs a mentorship-led internship academy. Based in Nagpur, India.',
  },
  global: {
    company: 'SARAS Technologies',
    wordmark: 'SARAS',
    tagline: 'Engineering Ideas. Empowering Businesses.',
    location: 'Nagpur, Maharashtra, India',
    locationShort: 'Nagpur, Maharashtra',
    email: import.meta.env.VITE_CONTACT_EMAIL || 'hello@example.com',
    formEndpoint: import.meta.env.VITE_FORM_ENDPOINT || '',
    siteUrl: import.meta.env.VITE_SITE_URL || 'https://example.com',
  },
  nav: {
    links: [
      { label: 'Services', href: '#services' },
      { label: 'Process', href: '#process' },
      { label: 'Academy', href: '#academy' },
      { label: 'Work', href: '#work' },
      { label: 'Contact', href: '#contact' },
    ],
    copyEmail: 'Copy email',
    copiedEmail: 'Email copied',
    menuOpen: 'Menu',
    menuClose: 'Close',
  },
  hero: {
    eyebrow: 'SARAS Technologies · Nagpur, India',
    headline: {
      before: 'We build software that ',
      accent: 'works',
      after: ', and developers who can.',
    },
    sub: 'A small studio for web, mobile and AI, with a mentorship academy built in.',
    primaryCta: { label: 'Start a project →', href: '#contact' },
    secondaryCta: { label: 'Join the Academy', href: '#academy' },
    cursorHint: 'Move your cursor',
    marquee: [
      'Web',
      'Mobile',
      'AI & Automation',
      'UI/UX',
      'Cloud',
      'Custom Software',
    ],
  },
  services: {
    label: '01 / What we do',
    headline: {
      before: 'Three things, done ',
      accent: 'properly',
      after: '.',
    },
    items: [
      {
        id: 'web',
        title: 'Web',
        description:
          'Websites and web apps that load fast and turn visitors into customers.',
        tags: ['Business sites', 'E-commerce', 'Full-stack'],
        demoLabel: 'Sample · Typing browser',
        demoSummary: 'Preview frame for responsive web builds.',
      },
      {
        id: 'mobile',
        title: 'Mobile',
        description:
          'Android, iOS and cross-platform apps shaped around how people really use their phones.',
        tags: ['Android', 'iOS', 'Flutter'],
        demoLabel: 'Sample · Phone screen',
        demoSummary: 'Preview frame for mobile app flows.',
      },
      {
        id: 'ai',
        title: 'AI & automation',
        description:
          'Assistants and workflows that take repetitive work off your plate.',
        tags: ['Chatbots', 'GenAI', 'Workflows'],
        demoLabel: 'Sample · Chat bubbles',
        demoSummary: 'Preview frame for workflow assistants.',
      },
    ],
    demos: {
      badge: 'Sample',
      browser: {
        url: 'studio.local / launch',
        headline: 'Fast pages that convert.',
        lines: [
          '01 · Semantic markup',
          '02 · Sub-second load',
          '03 · Clear enquiry path',
        ],
        cta: 'Book a call →',
      },
      phone: {
        time: '09:41',
        title: 'Field Orders',
        status: 'Synced · offline ready',
        cards: [
          { label: 'New quote request', meta: 'Nagpur · 2m ago' },
          { label: 'Build #14 ready', meta: 'Android · iOS' },
        ],
      },
      chat: {
        userMessage: 'Can you summarise today’s enquiry queue?',
        botMessage:
          '3 new enquiries tagged: 2 web builds, 1 automation workflow. Draft replies queued for review.',
        status: 'Grounded on your docs',
      },
    },
    alsoAvailableLabel: 'Also available',
    alsoAvailable:
      'UI/UX design, cloud deployment, backend and API work, custom business software, ongoing maintenance.',
  },
  process: {
    label: '02 / How we work',
    headline: {
      before: 'From first call to ',
      accent: 'launch',
      after: '.',
    },
    steps: [
      {
        id: 'listen',
        title: 'Listen',
        description:
          'We learn your goals, budget and deadline before touching code.',
        checkLabel: 'Discovery notes & constraints signed off',
      },
      {
        id: 'plan',
        title: 'Plan',
        description:
          'Clear scope, stack, timeline and a quotation you can trust.',
        checkLabel: 'Architecture, milestones & quote approved',
      },
      {
        id: 'build',
        title: 'Build',
        description: 'Regular updates and code reviews, not radio silence.',
        checkLabel: 'Weekly staging builds & peer code reviews',
      },
      {
        id: 'test',
        title: 'Test',
        description:
          'Function, speed, usability and security, checked before you see it.',
        checkLabel: 'Performance, accessibility & security pass',
      },
      {
        id: 'ship',
        title: 'Ship',
        description: 'Deployment, documentation and support after launch.',
        checkLabel: 'Production deploy & handover documentation',
      },
    ],
    demo: {
      label: 'Sample project · demo data',
      title: 'Release checklist',
    },
  },
  academy: {
    label: '03 / SARAS Academy',
    headline: {
      before: 'Learn by ',
      accent: 'shipping',
      after: '.',
    },
    intro:
      'Our internships are practical, not theoretical. Every intern gets a dedicated mentor, weekly check-ins, code reviews and supervised work on real projects, and finishes with a certificate you can verify.',
    domainsLabel: '11 domains',
    domains: [
      'Frontend',
      'Backend',
      'Full Stack',
      'Android',
      'Flutter',
      'Python',
      'Java',
      'AI & GenAI',
      'UI/UX',
      'Testing & QA',
      'Cloud & DevOps',
    ],
    programLabel: 'Programme flow',
    programSteps: [
      'Apply',
      'Screening',
      'Assessment',
      'Offer',
      'Orientation',
      'Mentor assigned',
      'Tasks',
      'Weekly reviews',
      'Final assessment',
      'Certificate',
    ],
    codeReview: {
      badge: 'Sample',
      title: 'Mentor code review',
      filename: 'src/api/quotes.ts',
      diffLines: [
        {
          type: 'ctx',
          lineNo: '14',
          code: 'export async function sendQuote(endpoint: string, body: string) {',
        },
        {
          type: 'del',
          lineNo: '15',
          code: '-  const res = await fetch(endpoint, { method: "POST", body });',
        },
        {
          type: 'add',
          lineNo: '15',
          code: '+  const signal = AbortSignal.timeout(8000);',
        },
        {
          type: 'add',
          lineNo: '16',
          code: '+  const res = await fetch(endpoint, { method: "POST", body, signal });',
        },
        { type: 'ctx', lineNo: '17', code: '  return res.ok;' },
        { type: 'ctx', lineNo: '18', code: '}' },
      ],
      mentorLabel: 'Mentor review',
      comment:
        'Good separation here. Add an AbortSignal timeout before shipping so slow requests fail cleanly.',
    },
    certificate: {
      badge: 'Sample',
      heading: 'Certificate of internship completion',
      nameLabel: 'Name',
      nameValue: 'Placeholder Intern',
      domainLabel: 'Domain',
      domainValue: 'Full Stack',
      durationLabel: 'Duration',
      durationValue: '12 weeks (Sample)',
      idLabel: 'ID',
      idValue: 'SARAS-2026-000',
      verificationNote: 'Verification — coming soon',
      disclaimer:
        'Note: certificates are internship-completion certificates, not government-accredited qualifications.',
    },
    cta: { label: 'Express interest →', href: '#contact' },
  },
  work: {
    label: '04 / In the lab',
    headline: {
      before: 'What we’re ',
      accent: 'making',
      after: '.',
    },
    intro: 'Concept builds while our first client projects get underway.',
    items: [
      {
        id: 'local-business-site',
        title: 'Local business site',
        description: 'Fast, mobile-first, with an enquiry flow.',
        badge: 'Concept',
        status: 'Case study — coming soon',
      },
      {
        id: 'quotes-dashboard',
        title: 'Quotes dashboard',
        description: 'Enquiries, quotations and project status in one place.',
        badge: 'Concept',
        status: 'Case study — coming soon',
      },
      {
        id: 'ai-support-assistant',
        title: 'AI support assistant',
        description: 'Answers customer questions from your own content.',
        badge: 'Concept',
        status: 'Case study — coming soon',
      },
    ],
  },
  team: {
    label: '05 / The team',
    headline: {
      before: 'Developers first. ',
      accent: 'Mentors',
      after: ' always.',
    },
    placeholderNote:
      'Placeholder profiles — real founder details will be added before launch.',
    members: [
      {
        id: 'founder-1',
        initials: 'P1',
        name: 'Founder name',
        badge: 'Placeholder',
        role: 'Role (Placeholder)',
        note: 'One line about what they build or mentor (Placeholder).',
      },
      {
        id: 'founder-2',
        initials: 'P2',
        name: 'Founder name',
        badge: 'Placeholder',
        role: 'Role (Placeholder)',
        note: 'One line about what they build or mentor (Placeholder).',
      },
      {
        id: 'founder-3',
        initials: 'P3',
        name: 'Founder name',
        badge: 'Placeholder',
        role: 'Role (Placeholder)',
        note: 'One line about what they build or mentor (Placeholder).',
      },
    ],
  },
  contact: {
    label: '06 / Get in touch',
    headline: {
      before: 'Got an idea? ',
      accent: 'Say hi.',
      after: '',
    },
    sub: 'Tell us what you need, or that you want to learn with us. Either way, we’ll reply.',
    copyEmailLabel: 'Copy email',
    form: {
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@company.com',
      intentLabel: 'I’m here for',
      intentOptions: [
        'Website or web app',
        'Mobile app',
        'AI or automation',
        'An internship',
        'Something else',
      ],
      messageLabel: 'Message',
      messagePlaceholder: 'A few lines about your project or interest…',
      honeypotLabel: 'Company',
      submitLabel: 'Send message →',
      submittingLabel: 'Sending…',
      privacyNote: 'We only use your details to reply to you.',
      successMessage: 'Thank you. We’ve got your message and will reply soon.',
      errorMessage: 'Something went wrong. Please email us directly.',
      unconfiguredMessage:
        'Form endpoint is not configured yet. Please email us directly.',
      validation: {
        nameRequired: 'Please enter your name.',
        emailInvalid: 'Please enter a valid email address.',
        messageRequired: 'Please enter a short message.',
      },
    },
  },
  footer: {
    tagline: 'Engineering Ideas. Empowering Businesses.',
    location: 'Nagpur, Maharashtra',
    copyright: '© 2026 SARAS Technologies',
    madeIn: 'Designed & coded in Nagpur',
    links: [
      { label: 'Privacy', href: '/privacy.html' },
      { label: 'Terms', href: '/terms.html' },
    ],
  },
};
