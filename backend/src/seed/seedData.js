export const SKILL_CATEGORIES = [
  'Programming & Tech',
  'UI/UX & Design',
  'Data Science & AI',
  'Languages',
  'Music & Audio',
  'Career & Academics',
  'Productivity & Writing',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const SESSION_DURATIONS = [30, 45, 60, 90];
export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;
export const INITIAL_DEMO_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;

export const TRANSACTION_TYPES = {
  INITIAL_GRANT: 'Initial Grant',
  BOOKING_SPEND: 'Booking Spend',
  CANCELLATION_REFUND: 'Cancellation Refund',
  SESSION_EARNING: 'Session Earning',
};

export const BOOKING_STATUSES = {
  BOOKED: 'Booked',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

function addMinutes(isoOrDate, minutes) {
  return new Date(new Date(isoOrDate).getTime() + minutes * 60 * 1000);
}

function offsetDateIso(baseDate, { days = 0, hours = 0, minutes = 0 } = {}) {
  const d = new Date(baseDate);
  d.setSeconds(0, 0);
  const totalMs = ((days * 24 + hours) * 60 + minutes) * 60 * 1000;
  return new Date(d.getTime() + totalMs).toISOString();
}

export function createInitialSeedData(referenceDate = new Date()) {
  const base = new Date(referenceDate);
  base.setSeconds(0, 0);

  const members = [
    {
      id: 'mem-1',
      name: 'SAURAV KUMAR',
      initials: 'SK',
      department: 'Computer Science • Junior',
      bio: 'Full-stack React & Python mentor who turns complex data structures and frontend architecture into clear mental models.',
      skillsSummary: ['React & TypeScript', 'Python Algorithms', 'Git & Docker'],
      avatarColor: 'from-indigo-600 to-purple-600',
      credits: INITIAL_DEMO_CREDITS,
    },
    {
      id: 'mem-2',
      name: 'Maya Lin',
      initials: 'ML',
      department: 'Product Design • Senior',
      bio: 'Design systems lead and portfolio reviewer helping developers build crisp, accessible interfaces in Figma.',
      skillsSummary: ['Figma Design Systems', 'UX Wireframing', 'Career & Notion'],
      avatarColor: 'from-purple-600 to-pink-500',
      credits: INITIAL_DEMO_CREDITS,
    },
    {
      id: 'mem-3',
      name: "Liam O'Connor",
      initials: 'LO',
      department: 'Data Science • Senior',
      bio: 'Analytics mentor specializing in SQL query optimization, exploratory data analysis, and practical ML.',
      skillsSummary: ['SQL & Data Modeling', 'Data Storytelling', 'Applied ML'],
      avatarColor: 'from-sky-600 to-indigo-600',
      credits: INITIAL_DEMO_CREDITS,
    },
    {
      id: 'mem-4',
      name: 'Sofia Alvarez',
      initials: 'SA',
      department: 'Music & Linguistics • Sophomore',
      bio: 'Bilingual conversational Spanish coach, acoustic fingerstyle guitarist, and technical writing mentor.',
      skillsSummary: ['Conversational Spanish', 'Acoustic Guitar', 'Technical Writing'],
      avatarColor: 'from-emerald-600 to-teal-600',
      credits: INITIAL_DEMO_CREDITS,
    },
  ];

  const makeSlot = (id, days, hours, minutes, durationMinutes) => {
    const startTime = offsetDateIso(base, { days, hours, minutes });
    const endTime = addMinutes(startTime, durationMinutes).toISOString();
    return {
      id,
      startTime,
      endTime,
      isBooked: false,
      bookingId: null,
    };
  };

  const skills = [
    {
      id: 'skill-1',
      mentorId: 'mem-1',
      title: 'React & TypeScript Architecture',
      description:
        'Learn clean component composition, custom hooks, state modeling, and practical TypeScript patterns for scalable student projects.',
      category: 'Programming & Tech',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratings: [
        { id: 'rat-1', bookingId: 'bk-hist-1', learnerId: 'mem-2', learnerName: 'Maya Lin', score: 5, comment: 'Super clear breakdown of Context vs custom hooks.', createdAt: offsetDateIso(base, { days: -3 }) },
      ],
      slots: [
        makeSlot('slot-1-1', 1, 3, 0, 60),
        makeSlot('slot-1-2', 2, 5, 0, 60),
        makeSlot('slot-1-3', 4, 2, 0, 60),
      ],
    },
    {
      id: 'skill-2',
      mentorId: 'mem-1',
      title: 'Python Algorithms & Problem Solving',
      description:
        'Master sliding windows, recursion, trees, and hash map patterns with live dry-run walkthroughs for coding interviews.',
      category: 'Programming & Tech',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratings: [
        { id: 'rat-2', bookingId: 'bk-hist-2', learnerId: 'mem-3', learnerName: "Liam O'Connor", score: 5, comment: 'Finally understood BFS/DFS recursion trees.', createdAt: offsetDateIso(base, { days: -4 }) },
      ],
      slots: [
        makeSlot('slot-2-1', 1, 6, 0, 60),
        makeSlot('slot-2-2', 3, 4, 0, 60),
        makeSlot('slot-2-3', 5, 3, 0, 60),
      ],
    },
    {
      id: 'skill-3',
      mentorId: 'mem-2',
      title: 'Figma Design Systems & Auto Layout',
      description:
        'Build reusable UI kits, responsive Auto Layout frames, and consistent color/type tokens for web and mobile apps.',
      category: 'UI/UX & Design',
      level: 'Beginner',
      durationMinutes: 45,
      creditCost: 2,
      ratings: [
        { id: 'rat-3', bookingId: 'bk-hist-3', learnerId: 'mem-4', learnerName: 'Sofia Alvarez', score: 5, comment: 'Auto Layout clicked within 20 minutes!', createdAt: offsetDateIso(base, { days: -2 }) },
      ],
      slots: [
        makeSlot('slot-3-1', 1, 2, 0, 45),
        makeSlot('slot-3-2', 3, 1, 0, 45),
        makeSlot('slot-3-3', 6, 4, 0, 45),
      ],
    },
    {
      id: 'skill-4',
      mentorId: 'mem-2',
      title: 'UX Portfolio & Case Study Critique',
      description:
        'Get structured feedback on your product case studies, storytelling flow, visual hierarchy, and interactive prototypes.',
      category: 'UI/UX & Design',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      ratings: [
        { id: 'rat-4', bookingId: 'bk-hist-4', learnerId: 'mem-1', learnerName: 'SAURAV KUMAR', score: 4, comment: 'Actionable feedback on spacing and typography.', createdAt: offsetDateIso(base, { days: -5 }) },
      ],
      slots: [
        makeSlot('slot-4-1', 2, 2, 0, 60),
        makeSlot('slot-4-2', 4, 5, 0, 60),
        makeSlot('slot-4-3', 6, 1, 0, 60),
      ],
    },
    {
      id: 'skill-5',
      mentorId: 'mem-3',
      title: 'SQL & Relational Data Modeling',
      description:
        'Design normalized schemas and write confident JOINs, CTEs, and window functions using real-world analytics datasets.',
      category: 'Data Science & AI',
      level: 'Beginner',
      durationMinutes: 45,
      creditCost: 2,
      ratings: [
        { id: 'rat-5', bookingId: 'bk-hist-5', learnerId: 'mem-2', learnerName: 'Maya Lin', score: 5, comment: 'Window functions made simple and practical.', createdAt: offsetDateIso(base, { days: -2 }) },
      ],
      slots: [
        makeSlot('slot-5-1', 2, 4, 0, 45),
        makeSlot('slot-5-2', 4, 3, 0, 45),
        makeSlot('slot-5-3', 5, 6, 0, 45),
      ],
    },
    {
      id: 'skill-6',
      mentorId: 'mem-3',
      title: 'Applied Machine Learning with Scikit-Learn',
      description:
        'Go from raw tabular CSVs to cross-validated pipelines, feature engineering, and clear model evaluation metrics.',
      category: 'Data Science & AI',
      level: 'Advanced',
      durationMinutes: 90,
      creditCost: 5,
      ratings: [
        { id: 'rat-6', bookingId: 'bk-hist-6', learnerId: 'mem-1', learnerName: 'SAURAV KUMAR', score: 5, comment: 'In-depth pipeline debugging and metric tradeoffs.', createdAt: offsetDateIso(base, { days: -6 }) },
      ],
      slots: [
        makeSlot('slot-6-1', 2, 6, 0, 90),
        makeSlot('slot-6-2', 5, 2, 0, 90),
      ],
    },
    {
      id: 'skill-7',
      mentorId: 'mem-4',
      title: 'Conversational Spanish Practice Lab',
      description:
        'Build speaking confidence through natural role-play dialogues, pronunciation coaching, and everyday idioms.',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      ratings: [
        { id: 'rat-7', bookingId: 'bk-hist-7', learnerId: 'mem-2', learnerName: 'Maya Lin', score: 5, comment: 'Warm, patient, and fun conversation practice!', createdAt: offsetDateIso(base, { days: -3 }) },
      ],
      slots: [
        makeSlot('slot-7-1', 1, 1, 0, 30),
        makeSlot('slot-7-2', 2, 3, 0, 30),
        makeSlot('slot-7-3', 4, 1, 0, 30),
        makeSlot('slot-7-4', 6, 2, 0, 30),
      ],
    },
    {
      id: 'skill-8',
      mentorId: 'mem-4',
      title: 'Acoustic Fingerstyle Guitar Basics',
      description:
        'Learn alternating thumb patterns, clean chord transitions, and how to arrange simple melodies on acoustic guitar.',
      category: 'Music & Audio',
      level: 'Beginner',
      durationMinutes: 45,
      creditCost: 2,
      ratings: [
        { id: 'rat-8', bookingId: 'bk-hist-8', learnerId: 'mem-3', learnerName: "Liam O'Connor", score: 4, comment: 'Great rhythm drills and hand posture tips.', createdAt: offsetDateIso(base, { days: -4 }) },
      ],
      slots: [
        makeSlot('slot-8-1', 1, 5, 0, 45),
        makeSlot('slot-8-2', 3, 6, 0, 45),
        makeSlot('slot-8-3', 5, 4, 0, 45),
      ],
    },
    {
      id: 'skill-9',
      mentorId: 'mem-1',
      title: 'Git Branching, Rebasing & Team Workflows',
      description:
        'Stop fearing merge conflicts. Practice interactive rebase, cherry-pick, PR reviews, and clean commit history.',
      category: 'Programming & Tech',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      ratings: [
        { id: 'rat-9', bookingId: 'bk-hist-9', learnerId: 'mem-2', learnerName: 'Maya Lin', score: 5, comment: 'Saved our group project from merge chaos.', createdAt: offsetDateIso(base, { days: -2 }) },
      ],
      slots: [
        makeSlot('slot-9-1', 1, 4, 0, 30),
        makeSlot('slot-9-2', 3, 2, 0, 30),
        makeSlot('slot-9-3', 5, 1, 0, 30),
      ],
    },
    {
      id: 'skill-10',
      mentorId: 'mem-1',
      title: 'Docker Containers & Local Dev Environments',
      description:
        'Package Node and Python apps cleanly with multi-stage Dockerfiles, Compose stacks, and environment variable hygiene.',
      category: 'Programming & Tech',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratings: [
        { id: 'rat-10', bookingId: 'bk-hist-10', learnerId: 'mem-3', learnerName: "Liam O'Connor", score: 4, comment: 'Clear walkthrough of volumes and networking.', createdAt: offsetDateIso(base, { days: -5 }) },
      ],
      slots: [
        makeSlot('slot-10-1', 2, 1, 0, 60),
        makeSlot('slot-10-2', 4, 6, 0, 60),
        makeSlot('slot-10-3', 6, 5, 0, 60),
      ],
    },
    {
      id: 'skill-11',
      mentorId: 'mem-2',
      title: 'Technical Resume & Mock Behavioral Interview',
      description:
        'Sharpen bullet points using measurable impact and practice STAR storytelling for software & product internships.',
      category: 'Career & Academics',
      level: 'Beginner',
      durationMinutes: 45,
      creditCost: 2,
      ratings: [
        { id: 'rat-11', bookingId: 'bk-hist-11', learnerId: 'mem-1', learnerName: 'SAURAV KUMAR', score: 5, comment: 'Transformed my project bullets in one session.', createdAt: offsetDateIso(base, { days: -1 }) },
      ],
      slots: [
        makeSlot('slot-11-1', 1, 7, 0, 45),
        makeSlot('slot-11-2', 3, 5, 0, 45),
        makeSlot('slot-11-3', 6, 3, 0, 45),
      ],
    },
    {
      id: 'skill-12',
      mentorId: 'mem-2',
      title: 'Notion Second Brain & Semester Planner',
      description:
        'Build a linked course tracker, assignment dashboard, and spaced-repetition study log tailored to your semester.',
      category: 'Productivity & Writing',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      ratings: [
        { id: 'rat-12', bookingId: 'bk-hist-12', learnerId: 'mem-4', learnerName: 'Sofia Alvarez', score: 4, comment: 'Clean template and practical weekly review habit.', createdAt: offsetDateIso(base, { days: -3 }) },
      ],
      slots: [
        makeSlot('slot-12-1', 1, 8, 0, 30),
        makeSlot('slot-12-2', 4, 4, 0, 30),
        makeSlot('slot-12-3', 5, 5, 0, 30),
      ],
    },
    {
      id: 'skill-13',
      mentorId: 'mem-3',
      title: 'Data Storytelling & Executive Dashboards',
      description:
        'Choose the right charts, strip visual clutter, and turn notebook findings into crisp presentation narratives.',
      category: 'Data Science & AI',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratings: [],
      slots: [
        makeSlot('slot-13-1', 2, 7, 0, 60),
        makeSlot('slot-13-2', 4, 7, 0, 60),
        makeSlot('slot-13-3', 6, 6, 0, 60),
      ],
    },
    {
      id: 'skill-14',
      mentorId: 'mem-4',
      title: 'Academic Paper & Technical Writing Workshop',
      description:
        'Structure engineering reports, abstracts, and README docs so reviewers grasp your contribution in seconds.',
      category: 'Productivity & Writing',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 1,
      ratings: [
        { id: 'rat-14', bookingId: 'bk-hist-14', learnerId: 'mem-3', learnerName: "Liam O'Connor", score: 5, comment: 'Great clarity checklist for project reports.', createdAt: offsetDateIso(base, { days: -2 }) },
      ],
      slots: [
        makeSlot('slot-14-1', 2, 8, 0, 30),
        makeSlot('slot-14-2', 5, 7, 0, 30),
      ],
    },
  ];

  const bookings = [];

  const transactions = members.map((m, idx) => ({
    id: `tx-init-${m.id}`,
    memberId: m.id,
    type: TRANSACTION_TYPES.INITIAL_GRANT,
    amount: INITIAL_DEMO_CREDITS,
    bookingId: null,
    description: 'Welcome demo credit grant',
    createdAt: offsetDateIso(base, { days: -7, minutes: idx }),
  }));

  return {
    activeMemberId: 'mem-1',
    nextBookingSequence: 1001,
    members,
    skills,
    bookings,
    transactions,
  };
}
