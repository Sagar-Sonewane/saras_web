import { foundersData, type FounderProfile } from '../data/founders';
import { founderProjects, type Project } from '../data/projects';

export type { FounderProfile, FounderSocialLinks } from '../data/founders';
export type { Project, ProjectStat, ProjectLinks } from '../data/projects';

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
  readonly projectIds: readonly string[];
}

export interface ServicesPanelContent {
  readonly label: string;
  readonly sublabel: string;
  readonly builtByPrefix: string;
  readonly statBadgeText: string;
  readonly statAsOfPrefix: string;
  readonly defaultLinkLabels: {
    readonly live: string;
    readonly store: string;
    readonly github: string;
  };
  readonly projects: readonly Project[];
}

export type ProcessIllustration =
  | {
      readonly kind: 'brief';
      readonly items: readonly string[];
      readonly badge: string;
    }
  | {
      readonly kind: 'milestones';
      readonly items: readonly string[];
      readonly badge: string;
    }
  | {
      readonly kind: 'demos';
      readonly items: readonly string[];
      readonly badge: string;
    }
  | {
      readonly kind: 'checks';
      readonly items: readonly string[];
    }
  | {
      readonly kind: 'handover';
      readonly items: readonly string[];
    };

export interface ProcessStep {
  readonly id: string;
  readonly num: string;
  readonly title: string;
  readonly description: string;
  readonly receive: string;
  readonly weDo: readonly string[];
  readonly youDo: readonly string[];
  readonly illustration: ProcessIllustration;
}

export interface WorkItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly badge: string;
  readonly status: string;
}

export type TeamMember = FounderProfile;

export interface HeroCallout {
  readonly id: 'build' | 'grow';
  readonly label: string;
  readonly href: string;
}

export interface AudiencePanel {
  readonly id: 'business' | 'learners';
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly bullets: readonly string[];
  readonly cta: NavLinkItem;
  readonly micro: string;
  readonly variant: 'primary' | 'ghost';
}

export interface SocialLinkItem {
  readonly label: string;
  readonly href: string;
}

export interface SiteContent {
  readonly availability: boolean;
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
    readonly cta: NavLinkItem;
    readonly copyEmail: string;
    readonly copiedEmail: string;
    readonly menuOpen: string;
    readonly menuClose: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly sub: string;
    readonly primaryCta: NavLinkItem;
    readonly secondaryCta: NavLinkItem;
    readonly cursorHint: string;
    readonly callouts: readonly HeroCallout[];
    readonly infoBar: {
      readonly location: string;
      readonly available: string;
      readonly unavailable: string;
      readonly scrollHint: string;
    };
  };
  readonly audience: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly panels: readonly AudiencePanel[];
    readonly otherCta: NavLinkItem;
  };
  readonly services: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly items: readonly ServiceItem[];
    readonly panel: ServicesPanelContent;
    readonly alsoAvailableLabel: string;
    readonly alsoAvailable: string;
  };
  readonly process: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly steps: readonly ProcessStep[];
    readonly explorer: {
      readonly youReceiveLabel: string;
      readonly weDoLabel: string;
      readonly youDoLabel: string;
      readonly illustrationLabel: string;
    };
  };
  readonly belief: {
    readonly label: string;
    readonly statement: string;
    readonly signoff: string;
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
    readonly whatYouGet: {
      readonly heading: string;
      readonly items: readonly string[];
    };
    readonly honestTerms: string;
    readonly nextIntakeLabel: string;
    readonly nextIntake?: string;
  };
  readonly work: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly intro: string;
    readonly cta: NavLinkItem;
    readonly items: readonly WorkItem[];
  };
  readonly team: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly intro: string;
    readonly placeholderNote?: string;
    readonly hintFine: string;
    readonly hintTouch: string;
    readonly expandOn: 'click' | 'hover';
    readonly collapsedArrow: string;
    readonly expandedLabel: string;
    readonly members: readonly FounderProfile[];
  };
  readonly contact: {
    readonly label: string;
    readonly headline: AccentHeadline;
    readonly sub: string;
    readonly intentSubtitles: {
      readonly project: string;
      readonly academy: string;
    };
    readonly intentMap: {
      readonly project: string;
      readonly academy: string;
      readonly other: string;
    };
    readonly copyEmailLabel: string;
    readonly nextSteps: {
      readonly heading: string;
      readonly items: readonly string[];
    };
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
    readonly label: string;
    readonly descriptor: string;
    readonly locationLine: string;
    readonly actionCta: {
      readonly label: string;
      readonly href: string;
    };
    readonly socialHeading: string;
    readonly social: {
      readonly linkedin: SocialLinkItem;
      readonly github: SocialLinkItem;
      readonly instagram: SocialLinkItem;
    };
    readonly columns: {
      readonly site: {
        readonly heading: string;
        readonly links: readonly NavLinkItem[];
      };
      readonly legal: {
        readonly heading: string;
        readonly links: readonly NavLinkItem[];
      };
    };
    readonly tagline: string;
    readonly location: string;
    readonly copyright: string;
    readonly madeIn: string;
    readonly backToTop: string;
    readonly links: readonly NavLinkItem[];
  };
}

export const siteContent: SiteContent = {
  availability: true,
  a11y: {
    skipToContent: 'Skip to main content',
    primaryNavLabel: 'Primary navigation',
    footerNavLabel: 'Legal links',
    sphereCanvasLabel: 'Decorative interactive particle sphere',
  },
  meta: {
    title: 'SARAS Technologies — Independent technology studio in Nagpur',
    description:
      'SARAS builds websites, mobile apps and AI tools for ambitious businesses, and trains the next generation of developers through a mentor-led academy in Nagpur, India.',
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
      { label: 'Team', href: '#team' },
    ],
    cta: { label: 'Let’s talk ↗', href: '#contact?intent=project' },
    copyEmail: 'Copy email',
    copiedEmail: 'Email copied',
    menuOpen: 'Menu',
    menuClose: 'Close',
  },
  hero: {
    eyebrow: 'Independent technology studio',
    headline: 'We build software that *works*, and developers who can.',
    sub: 'Thoughtfully engineered websites, mobile apps and AI for ambitious businesses, and an academy that trains the developers behind them.',
    primaryCta: {
      label: 'Let’s build together →',
      href: '#contact?intent=project',
    },
    secondaryCta: { label: 'See what we’re building ↗', href: '#work' },
    cursorHint: 'Move to interact',
    callouts: [
      { id: 'build', label: '01 / BUILD', href: '#services' },
      { id: 'grow', label: '02 / GROW', href: '#academy' },
    ],
    infoBar: {
      location: 'Based in Nagpur, India',
      available: 'Available for projects',
      unavailable: 'Currently booked',
      scrollHint: 'Scroll to explore ↓',
    },
  },
  audience: {
    label: 'Start here',
    headline: {
      before: 'Two ways ',
      accent: 'in',
      after: '.',
    },
    panels: [
      {
        id: 'business',
        label: 'For businesses',
        title: 'Need something built?',
        description:
          'A website, app or AI tool: scoped clearly, built carefully, supported after launch.',
        bullets: [
          'Websites and web apps',
          'Mobile and desktop apps',
          'AI and automation',
        ],
        cta: { label: 'Start a project →', href: '#contact?intent=project' },
        micro: 'Tell us what you need. We reply with questions or a call slot.',
        variant: 'primary',
      },
      {
        id: 'learners',
        label: 'For learners',
        title: 'Want to learn on real projects?',
        description:
          'Join the SARAS Academy: a mentor, weekly reviews and supervised work on real software.',
        bullets: [
          '11 domains to choose from',
          'Weekly code reviews',
          'Certificate with QR verification (coming soon)',
        ],
        cta: {
          label: 'Apply to the Academy →',
          href: '#contact?intent=academy',
        },
        micro: 'Structured learning. Terms are shared upfront.',
        variant: 'ghost',
      },
    ],
    otherCta: {
      label: 'Not sure yet? Say hi →',
      href: '#contact?intent=other',
    },
  },
  services: {
    label: '01 / What we build',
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
        projectIds: ['practice-portal', 'studysync'],
      },
      {
        id: 'mobile',
        title: 'Mobile & desktop apps',
        description:
          'Android, iOS and cross-platform apps shaped around how people really use their phones.',
        tags: ['Android', 'iOS', 'Flutter'],
        projectIds: ['localshare'],
      },
      {
        id: 'ai',
        title: 'AI & automation',
        description:
          'Assistants and workflows that take repetitive work off your plate.',
        tags: ['Chatbots', 'GenAI', 'Workflows'],
        projectIds: ['transcribe-studio'],
      },
    ],
    panel: {
      label: 'Built by our founders',
      sublabel: 'Founder projects, not client work.',
      builtByPrefix: 'Built by',
      statBadgeText: '1,000+ downloads on the Microsoft Store',
      statAsOfPrefix: 'as of',
      defaultLinkLabels: {
        live: 'Live ↗',
        store: 'Microsoft Store ↗',
        github: 'GitHub ↗',
      },
      projects: founderProjects,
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
    explorer: {
      youReceiveLabel: 'You receive',
      weDoLabel: 'We do',
      youDoLabel: 'You do',
      illustrationLabel: 'Illustration · sample data',
    },
    steps: [
      {
        id: 'listen',
        num: '01',
        title: 'Listen',
        description:
          'We learn your goals, budget and deadline before touching code.',
        receive: 'A one-page brief we both sign off.',
        weDo: [
          'Ask about goals, users, budget and deadline.',
          'Spot risks early.',
        ],
        youDo: [
          'Share goals and examples you like.',
          'Send any existing material.',
        ],
        illustration: {
          kind: 'brief',
          items: ['Goal', 'Users', 'Budget', 'Deadline', 'Risks'],
          badge: 'Signed off',
        },
      },
      {
        id: 'plan',
        num: '02',
        title: 'Plan',
        description:
          'Clear scope, stack, timeline and a quotation you can trust.',
        receive: 'Scope, stack, milestones and a clear quotation.',
        weDo: ['Split the work into milestones.', 'Choose the right tech.'],
        youDo: ['Review the scope.', 'Approve the quote.'],
        illustration: {
          kind: 'milestones',
          items: ['M1', 'M2', 'M3', 'M4'],
          badge: 'Quote approved',
        },
      },
      {
        id: 'build',
        num: '03',
        title: 'Build',
        description: 'Regular updates and code reviews, not radio silence.',
        receive: 'Working builds to try, not just status reports.',
        weDo: ['Build in small slices.', "Review each other's code."],
        youDo: ['Try each demo.', 'Give feedback.'],
        illustration: {
          kind: 'demos',
          items: ['Demo 1', 'Demo 2', 'Demo 3'],
          badge: 'Feedback logged',
        },
      },
      {
        id: 'test',
        num: '04',
        title: 'Test',
        description:
          'Function, speed, usability and security, checked before you see it.',
        receive: 'A test summary before launch.',
        weDo: ['Test on real devices.', 'Fix issues before you see it.'],
        youDo: ['Do a final acceptance check.'],
        illustration: {
          kind: 'checks',
          items: [
            'Function',
            'Speed',
            'Usability',
            'Security',
            'Accessibility',
          ],
        },
      },
      {
        id: 'ship',
        num: '05',
        title: 'Ship',
        description: 'Deployment, documentation and support after launch.',
        receive: 'The live product, documentation and a handover.',
        weDo: ['Deploy and document.', 'Walk your team through it.'],
        youDo: ['Sign off.', 'Tell us what comes next.'],
        illustration: {
          kind: 'handover',
          items: [
            'Live product',
            'Source code',
            'Documentation',
            'Walkthrough',
            'Support options',
          ],
        },
      },
    ],
  },
  belief: {
    label: '03 / Our belief',
    statement:
      'We believe good software and good developers are built the same way: on real work, with honest feedback.',
    signoff: 'Built with purpose.',
  },
  academy: {
    label: '04 / SARAS Academy',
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
    whatYouGet: {
      heading: 'What you get',
      items: [
        'Real projects, supervised',
        'A dedicated mentor and weekly reviews',
        'A certificate with a QR you can verify (verification coming soon)',
      ],
    },
    honestTerms:
      'Internships are structured learning. Any stipend or offer depends on the programme and the project, and we say so upfront.',
    nextIntakeLabel: 'Next intake',
    cta: { label: 'Apply to the Academy →', href: '#contact?intent=academy' },
  },
  work: {
    label: '05 / In the lab',
    headline: {
      before: 'What we’re ',
      accent: 'making',
      after: '.',
    },
    intro:
      'Our first client case studies will appear here. Until then, see what our founders have built.',
    cta: {
      label: 'See founder projects ↑',
      href: '#services',
    },
    items: [
      {
        id: 'client-project-01',
        title: 'Client project 01 · placeholder',
        description: 'Reserved for our first client case study.',
        badge: 'Placeholder',
        status: 'Coming soon',
      },
      {
        id: 'client-project-02',
        title: 'Client project 02 · placeholder',
        description: 'Reserved for our first client case study.',
        badge: 'Placeholder',
        status: 'Coming soon',
      },
      {
        id: 'client-project-03',
        title: 'Client project 03 · placeholder',
        description: 'Reserved for our first client case study.',
        badge: 'Placeholder',
        status: 'Coming soon',
      },
    ],
  },
  team: {
    label: '06 / The team',
    headline: {
      before: 'Developers first. ',
      accent: 'Mentors',
      after: ' always.',
    },
    intro:
      'Meet the minds behind SARAS. United by curiosity, driven by purpose, and committed to building technology that matters.',
    hintFine: 'Hover or tap a name to meet them',
    hintTouch: 'Tap a name to meet them',
    expandOn: 'click',
    collapsedArrow: '↗',
    expandedLabel: 'Meet the founder',
    members: foundersData,
  },
  contact: {
    label: '07 / Get in touch',
    headline: {
      before: 'Got an idea? ',
      accent: 'Say hi.',
      after: '',
    },
    sub: 'Tell us what you need, or that you want to learn with us. Either way, we’ll reply.',
    intentSubtitles: {
      project: 'Tell us what you need.',
      academy: 'Tell us about yourself and what you want to learn.',
    },
    intentMap: {
      project: 'Website or web app',
      academy: 'An internship',
      other: 'Something else',
    },
    copyEmailLabel: 'Copy email',
    nextSteps: {
      heading: 'What happens next',
      items: [
        'We read your message.',
        'We reply with questions or a call slot.',
        'You get a clear plan and quote, or next steps for the Academy.',
      ],
    },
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
    label: 'Built with purpose.',
    descriptor: 'Independent technology studio.',
    locationLine: 'Nagpur, India.',
    actionCta: {
      label: 'Start a project',
      href: '/#contact?intent=project',
    },
    socialHeading: 'CONNECT',
    // TODO: Replace empty href values with confirmed SARAS social profile URLs before launch.
    social: {
      linkedin: { label: 'LinkedIn', href: '' },
      github: { label: 'GitHub', href: '' },
      instagram: { label: 'Instagram', href: '' },
    },
    columns: {
      site: {
        heading: 'EXPLORE',
        links: [
          { label: 'Services', href: '/#services' },
          { label: 'Work', href: '/#work' },
          { label: 'Academy', href: '/#academy' },
          { label: 'Team', href: '/#team' },
        ],
      },
      legal: {
        heading: 'INFORMATION',
        links: [
          { label: 'Privacy', href: '/privacy.html' },
          { label: 'Terms', href: '/terms.html' },
          { label: 'Contact', href: '/#contact' },
        ],
      },
    },
    tagline: 'Engineering Ideas. Empowering Businesses.',
    location: 'Nagpur, Maharashtra',
    copyright: '© 2026 SARAS Technologies',
    madeIn: 'Designed & coded in Nagpur',
    backToTop: 'Back to top ↑',
    links: [
      { label: 'Privacy', href: '/privacy.html' },
      { label: 'Terms', href: '/terms.html' },
    ],
  },
};
