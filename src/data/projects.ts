export interface ProjectStat {
  readonly text: string;
  readonly source: string;
  readonly asOf: string;
  readonly verified: boolean;
}

export interface ProjectLinks {
  readonly live?: string;
  readonly store?: string;
  readonly github?: string;
}

export interface ProjectLinkLabels {
  readonly live?: string;
  readonly store?: string;
  readonly github?: string;
}

export interface Project {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly builtBy: string;
  readonly tags: readonly string[];
  readonly facts?: readonly string[];
  readonly status: 'live' | 'in-progress' | 'open-source';
  readonly links: ProjectLinks;
  readonly linkLabels?: ProjectLinkLabels;
  readonly image?: string;
  /**
   * Set to true once the corresponding WebP file is placed under public/images/projects/.
   * While false/missing, the UI renders a neutral 16:10 initials block without requesting a 404 image.
   */
  readonly imageAvailable?: boolean;
  readonly note?: string;
  readonly stat?: ProjectStat;
}

/**
 * Verified founder projects showcased in "01 / What we build".
 * Screenshots belong at public/images/projects/<id>.webp (1200x750, 16:10, < 150 KB).
 */
export const founderProjects: readonly Project[] = [
  {
    id: 'practice-portal',
    title: 'Verbal ability practice portal',
    summary:
      'A free practice tool for a cognitive language assessment, with reading, listening and writing modules, spoken answers and automatic scoring.',
    facts: [
      '65 reading sentences',
      '22 listening clips',
      '14 writing passages',
    ],
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Web Speech API'],
    builtBy: 'Sagar Sonewane',
    status: 'live',
    links: {
      live: 'https://capgemini-practice-portal.vercel.app/',
      github: 'https://github.com/Sagar-Sonewane/capgemini-practice-portal',
    },
    image: '/images/projects/practice-portal.webp',
    imageAvailable: false,
    note: 'Independent student project, not affiliated with Capgemini.',
  },
  {
    id: 'studysync',
    title: 'StudySync',
    summary:
      'Voice chat and an infinite shared whiteboard in one room, so remote learners and teams can talk and draw together.',
    tags: ['React', 'Node.js', 'WebSocket', 'Yjs', 'LiveKit', 'Supabase'],
    builtBy: 'Sagar Sonewane',
    status: 'in-progress',
    links: {
      live: 'https://studyboard-bice.vercel.app/',
      github: 'https://github.com/Sagar-Sonewane/studyboard',
    },
    image: '/images/projects/studysync.webp',
    imageAvailable: false,
  },
  {
    id: 'localshare',
    title: 'LocalShare',
    summary:
      'Offline file sharing between devices on the same Wi-Fi network: no internet, no cloud, no accounts.',
    facts: ['Available for Android, Windows and macOS'],
    tags: ['Flutter', 'Dart', 'TCP sockets'],
    builtBy: 'Ayush Sonewane, co-founder',
    status: 'live',
    links: {
      live: 'https://www.localshare.co.in/',
      store: 'https://apps.microsoft.com/detail/9N0N1T65S3K9',
    },
    linkLabels: {
      live: 'Website ↗',
      store: 'Microsoft Store ↗',
    },
    image: '/images/projects/localshare.webp',
    imageAvailable: false,
    // Confirmed by the owner on 2026-12-08. Update the number and asOf date when re-checked (quarterly).
    stat: {
      text: '1,000+ downloads on the Microsoft Store',
      source: 'Microsoft Store',
      asOf: 'Dec 2026',
      verified: true,
    },
  },
  {
    id: 'transcribe-studio',
    title: 'Transcribe Studio',
    summary:
      'An audio workbench that turns speech into clean, paired audio and transcript datasets for training speech models.',
    tags: ['Python', 'Faster-Whisper', 'PyTorch', 'Gradio'],
    builtBy: 'Sagar Sonewane',
    status: 'open-source',
    links: {
      github: 'https://github.com/Sagar-Sonewane/transcribe_studio',
    },
    image: '/images/projects/transcribe-studio.webp',
    imageAvailable: false,
  },
];
