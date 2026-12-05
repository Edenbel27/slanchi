// Client-side synthetic mock fallback so the Slanchi prototype works seamlessly
// even when running standalone (without the Express backend).

const state = {
  users: [
    { userId: 'usr_demo', email: 'demo@slanchi.org', displayName: 'Demo Member', createdAt: new Date().toISOString() },
  ],
  reflections: [],
  stories: [
    {
      storyId: 'story_001',
      title: 'Learning to say no without guilt',
      category: 'Relationships',
      excerpt: 'For years I felt setting boundaries meant being unkind. Learning that respect goes both ways changed everything.',
      body: 'For years I felt setting boundaries meant being unkind. Whenever I felt uncomfortable, I stayed silent to keep the peace. Reading about healthy communication helped me realize that expressing a clear boundary is an act of self-respect, not conflict. You are allowed to take up space safely.',
      authorDisplay: 'Anonymous',
      isOwnStory: false,
      commentsEnabled: true,
      likes: 24,
      likedByMe: false,
      commentCount: 2,
      publishedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      isSynthetic: true,
    },
    {
      storyId: 'story_002',
      title: 'Finding calm after heavy days at university',
      category: 'Mental Health',
      excerpt: 'Pressure at school and unwanted messages made me feel isolated. Talking to someone I trusted lifted the weight.',
      body: 'Pressure at university and repeated unwanted messages left me anxious every morning. I kept blaming myself until I opened up to a counselor and blocked the account. If you are carrying something heavy, speaking safely with someone you trust is a strong first step.',
      authorDisplay: 'Slanchi Member',
      isOwnStory: false,
      commentsEnabled: true,
      likes: 19,
      likedByMe: false,
      commentCount: 1,
      publishedAt: new Date(Date.now() - 86400000).toISOString(),
      isSynthetic: true,
    },
    {
      storyId: 'story_003',
      title: 'How I talked with my younger sister about online safety',
      category: 'Safety',
      excerpt: 'We set simple rules together for social apps and agreed she can always come to me without fear.',
      body: 'My younger sister got her first phone recently. Instead of lecturing her, we sat down and talked calmly about privacy settings, safe passwords, and what to do if someone makes her uncomfortable online. Knowing she will not be blamed makes all the difference.',
      authorDisplay: 'Anonymous',
      isOwnStory: false,
      commentsEnabled: true,
      likes: 31,
      likedByMe: false,
      commentCount: 1,
      publishedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
      isSynthetic: true,
    },
    {
      storyId: 'story_004',
      title: 'Small steps back to trusting my own voice',
      category: 'Life & School',
      excerpt: 'Rebuilding confidence takes patience, gentle support, and remembering none of it was your fault.',
      body: 'Rebuilding confidence takes patience and gentle support. On hard days, I remind myself that healing is not linear and that I deserve kindness, safety, and peace.',
      authorDisplay: 'Community Supporter',
      isOwnStory: false,
      commentsEnabled: true,
      likes: 15,
      likedByMe: false,
      commentCount: 0,
      publishedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      isSynthetic: true,
    },
  ],
  commentsByStory: {
    story_001: [
      { commentId: 'cmt_1', authorDisplay: 'Community Supporter', body: 'Thank you for sharing this reminder. Boundaries protect peace.', createdAt: new Date(Date.now() - 3600000 * 18).toISOString(), status: 'approved' },
      { commentId: 'cmt_2', authorDisplay: 'Anonymous', body: 'Needed to read this today. Sending warmth.', createdAt: new Date(Date.now() - 3600000 * 8).toISOString(), status: 'approved' },
    ],
    story_002: [
      { commentId: 'cmt_3', authorDisplay: 'Anonymous', body: 'You did the right thing protecting your peace.', createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), status: 'approved' },
    ],
    story_003: [
      { commentId: 'cmt_4', authorDisplay: 'Slanchi Member', body: 'Love how calm and supportive this approach is.', createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), status: 'approved' },
    ],
  },
  modLogs: [
    { id: 'mod_1', status: 'approved', categoryLabel: 'Supportive Reply', preview: 'Thank you for sharing this reminder. Boundaries protect peace.', reason: 'Warm, empathetic, and survivor-centred tone.' },
    { id: 'mod_2', status: 'blocked', categoryLabel: 'Victim Blaming', preview: 'Why did you even stay that long?', reason: 'Blocked by AI Safety Shield to prevent victim-blaming.' },
    { id: 'mod_3', status: 'pending_review', categoryLabel: 'Needs Review', preview: 'Contact this unverified number immediately...', reason: 'Held for safety verification of external contact details.' },
  ],
  chatSession: {
    participantId: 'part_self',
    identityMode: 'anonymous',
    displayLabel: 'Anonymous',
    displayName: '',
    token: 'mock_community_token',
  },
  chatParticipants: [
    { participantId: 'part_helper_1', displayLabel: 'Peer Listener (Sample)' },
    { participantId: 'part_helper_2', displayLabel: 'Calm Circle Member' },
  ],
  groupMessages: [
    { messageId: 'msg_1', senderId: 'part_helper_1', senderLabel: 'Peer Listener (Sample)', text: 'Welcome to this gentle space. Feel free to share or simply read along.', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { messageId: 'msg_2', senderId: 'part_helper_2', senderLabel: 'Calm Circle Member', text: 'Taking one calm breath at a time today. Wishing everyone peace.', createdAt: new Date(Date.now() - 1800000).toISOString() },
  ],
  directMessages: {},
};

const TOPICS = [
  {
    topicId: 'topic_001',
    title: 'GBV Basics',
    icon: '01',
    description: 'Clear, accessible explanations of what gender-based violence is and why it is never your fault.',
    lessons: [
      { lessonId: 'lesson_001', title: 'What is Gender-Based Violence?', excerpt: 'Understanding harmful behaviours directed at someone because of their gender, and knowing your dignity.', hasScenario: true },
      { lessonId: 'lesson_002', title: 'Recognizing Emotional & Digital Harm', excerpt: 'Harm is not only physical — intimidation, isolation, and online harassment also matter.', hasScenario: true },
    ],
  },
  {
    topicId: 'topic_002',
    title: 'Healthy Relationships',
    icon: '02',
    description: 'What mutual respect, trust, and shared decisions look like in daily life.',
    lessons: [
      { lessonId: 'lesson_003', title: 'Respect vs. Control', excerpt: 'How to tell the difference between caring support and controlling habits.', hasScenario: true },
    ],
  },
  {
    topicId: 'topic_003',
    title: 'Boundaries & Consent',
    icon: '03',
    description: 'Your body, time, and choices belong to you — freely given consent is always essential.',
    lessons: [
      { lessonId: 'lesson_004', title: 'Saying No Safely & Clearly', excerpt: 'Setting personal limits without guilt and recognizing when someone respects them.', hasScenario: true },
    ],
  },
  {
    topicId: 'topic_004',
    title: 'Mental Health & Healing',
    icon: '04',
    description: 'Gentle grounding practices and caring for your mind after stress.',
    lessons: [
      { lessonId: 'lesson_005', title: 'Grounding Through Heavy Moments', excerpt: 'Practical breathing and emotional support strategies for anxious days.', hasScenario: false },
    ],
  },
  {
    topicId: 'topic_005',
    title: 'Self-Care & Rights',
    icon: '05',
    description: 'Knowing your personal rights, self-worth, and pathways to support.',
    lessons: [
      { lessonId: 'lesson_006', title: 'Your Rights & Dignity', excerpt: 'Everyone deserves safety, autonomy, and freedom from harm.', hasScenario: false },
    ],
  },
];

const LESSONS = {
  lesson_001: {
    lessonId: 'lesson_001',
    topicId: 'topic_001',
    order: 1,
    title: 'What is Gender-Based Violence?',
    content: 'Gender-based violence (GBV) refers to any harmful act directed against a person because of their gender. It can take physical, emotional, sexual, economic, or digital forms. No matter the circumstance, harm is never the fault of the person experiencing it.',
    scenarios: [
      {
        scenarioId: 'sc_001',
        prompt: 'A friend tells you her partner checks her phone constantly and gets angry when she talks to family. She wonders if this is normal because he says it is "out of love." How might you respond?',
        options: [
          { optionId: 'opt_a', text: 'Gently share that caring does not require control, and listen without judging her.' },
          { optionId: 'opt_b', text: 'Tell her she should delete her family contacts so he stops getting upset.' },
        ],
      },
    ],
    relatedLessons: ['lesson_002', 'lesson_003'],
  },
  lesson_002: {
    lessonId: 'lesson_002',
    topicId: 'topic_001',
    order: 2,
    title: 'Recognizing Emotional & Digital Harm',
    content: 'Harm does not always leave visible marks. Constant put-downs, isolating someone from friends, monitoring messages, or threatening to share private photos are forms of emotional and digital abuse.',
    scenarios: [
      {
        scenarioId: 'sc_002',
        prompt: 'Someone threatens to share private messages unless you agree to meet them. What is the safest perspective?',
        options: [
          { optionId: 'opt_a', text: 'Save evidence safely, block if safe to do so, and reach out to a trusted person or support service.' },
          { optionId: 'opt_b', text: 'Keep it completely secret and blame yourself for trusting them.' },
        ],
      },
    ],
    relatedLessons: ['lesson_003', 'lesson_004'],
  },
  lesson_003: {
    lessonId: 'lesson_003',
    topicId: 'topic_002',
    order: 1,
    title: 'Respect vs. Control',
    content: 'In a healthy relationship, both people feel safe expressing disagreement, keeping friendships, and making independent choices. Control disguises itself as protection, while real care respects your freedom.',
    scenarios: [
      {
        scenarioId: 'sc_003',
        prompt: 'Which sign reflects mutual respect?',
        options: [
          { optionId: 'opt_a', text: 'Both partners can spend time with friends and share decisions openly.' },
          { optionId: 'opt_b', text: 'One partner decides who the other is allowed to speak with.' },
        ],
      },
    ],
    relatedLessons: ['lesson_004'],
  },
  lesson_004: {
    lessonId: 'lesson_004',
    topicId: 'topic_003',
    order: 1,
    title: 'Saying No Safely & Clearly',
    content: 'Consent is freely given, enthusiastic, and reversible at any moment. Saying no is your right in friendships, dating, marriage, and online spaces.',
    scenarios: [],
    relatedLessons: ['lesson_005'],
  },
  lesson_005: {
    lessonId: 'lesson_005',
    topicId: 'topic_004',
    order: 1,
    title: 'Grounding Through Heavy Moments',
    content: 'When stress feels overwhelming, slow your breathing: inhale gently for 4 seconds, hold for 4, exhale for 6. Notice five things you can see and four things you can touch to anchor yourself in the present moment.',
    scenarios: [],
    relatedLessons: ['lesson_006'],
  },
  lesson_006: {
    lessonId: 'lesson_006',
    topicId: 'topic_005',
    order: 1,
    title: 'Your Rights & Dignity',
    content: 'Every woman and girl has the right to bodily autonomy, safety at home and in public, education, and respectful treatment. Seeking support is a sign of strength.',
    scenarios: [],
    relatedLessons: ['lesson_001'],
  },
};

const BLOG_POSTS = [
  {
    postId: 'post_001',
    category: 'relationship',
    title: '5 practical signs of emotional safety in relationships',
    author: 'Dr. Selam T. (Sample Counselor)',
    readTime: '3 min read',
    excerpt: 'How calm communication and freedom to disagree build lasting trust.',
    body: 'Emotional safety means you can share how you feel without fearing punishment, humiliation, or silent treatment. In healthy relationships, disagreements happen, but both people remain respectful and committed to understanding each other.',
    reflectionQuiz: {
      question: 'When you express a concern to someone close to you, how do you usually feel afterward?',
      options: [
        { optionId: 'rq_1', text: 'Heard and respected, even when we disagree', reflection: 'Being heard without fear is a key part of emotional safety.' },
        { optionId: 'rq_2', text: 'Anxious or worried about making them angry', reflection: 'Walking on eggshells can be worth reflecting on gently with someone you trust.' },
      ],
    },
    publishedAt: '2026-11-10',
    isSynthetic: true,
  },
  {
    postId: 'post_002',
    category: 'mental',
    title: 'How to set gentle boundaries without guilt',
    author: 'Hana M. (Sample Therapist)',
    readTime: '4 min read',
    excerpt: 'Boundaries are not walls to push people away — they are clarity about how you need to be treated.',
    body: 'Many women are taught to prioritize everyone else’s comfort over their own safety. Setting a calm boundary like "I am not comfortable with that" or "I need space tonight" protects your energy and teaches others how to respect you.',
    reflectionQuiz: null,
    publishedAt: '2026-11-14',
    isSynthetic: true,
  },
  {
    postId: 'post_003',
    category: 'marriage',
    title: 'Shared decisions and respect in family life',
    author: 'Tigist A. (Sample Family Advisor)',
    readTime: '4 min read',
    excerpt: 'Exploring how mutual autonomy strengthens partnerships and homes.',
    body: 'Respectful partnerships rely on shared decision-making around finances, family planning, and personal goals. Neither partner should feel isolated or silenced in their own home.',
    reflectionQuiz: {
      question: 'How are everyday choices about time, friendships, or finances handled?',
      options: [
        { optionId: 'rq_3', text: 'Discussed openly with mutual respect', reflection: 'Shared voice and respect are healthy foundations.' },
        { optionId: 'rq_4', text: 'Controlled mostly by one person without discussion', reflection: 'Loss of personal autonomy is a signal worth exploring with a trusted supporter.' },
      ],
    },
    publishedAt: '2026-11-19',
    isSynthetic: true,
  },
];

const SHORT_VIDEOS = [
  {
    videoId: 'vid_001',
    title: 'Understanding consent in 90 seconds',
    duration: '1:30',
    summary: 'A calm visual explainer on what freely given, clear, and reversible consent means in everyday life.',
    isSynthetic: true,
  },
  {
    videoId: 'vid_002',
    title: 'Protecting your privacy online',
    duration: '2:05',
    summary: 'Quick steps to secure your accounts, manage location sharing, and document online harassment safely.',
    isSynthetic: true,
  },
  {
    videoId: 'vid_003',
    title: 'How to support a friend who opens up',
    duration: '1:45',
    summary: 'Three gentle responses that validate a friend without blaming or pressuring her.',
    isSynthetic: true,
  },
];

const REFLECTION_QUESTIONS = [
  {
    questionId: 'rq_1',
    category: 'safety',
    order: 1,
    text: 'Do you feel safe expressing your thoughts or saying no without fearing your partner’s anger?',
    options: [
      { optionId: 'o1', text: 'Yes, always or almost always', weight: 0 },
      { optionId: 'o2', text: 'Sometimes I hesitate', weight: 1 },
      { optionId: 'o3', text: 'Rarely — I often feel afraid of their reaction', weight: 2 },
    ],
  },
  {
    questionId: 'rq_2',
    category: 'control',
    order: 2,
    text: 'Do you feel free to stay in touch with family, friends, or manage your own time and money?',
    options: [
      { optionId: 'o1', text: 'Yes, my choices are respected', weight: 0 },
      { optionId: 'o2', text: 'Sometimes they check or question me', weight: 1 },
      { optionId: 'o3', text: 'No, they monitor or restrict who I see or spend', weight: 2 },
    ],
  },
  {
    questionId: 'rq_3',
    category: 'emotional',
    order: 3,
    text: 'Does your partner speak to you with respect, even during disagreements?',
    options: [
      { optionId: 'o1', text: 'Yes, we treat each other kindly', weight: 0 },
      { optionId: 'o2', text: 'Occasionally there are harsh words', weight: 1 },
      { optionId: 'o3', text: 'Often I am mocked, insulted, or blamed', weight: 2 },
    ],
  },
  {
    questionId: 'rq_4',
    category: 'safety',
    order: 4,
    text: 'Has anyone close to you ever threatened, pushed, or physically hurt you?',
    options: [
      { optionId: 'o1', text: 'No, never', weight: 0 },
      { optionId: 'o2', text: 'Once or twice, and it worried me', weight: 2 },
      { optionId: 'o3', text: 'Yes, more than once', weight: 3 },
    ],
  },
  {
    questionId: 'rq_5',
    category: 'control',
    order: 5,
    text: 'Are your personal boundaries around intimacy and privacy respected without pressure?',
    options: [
      { optionId: 'o1', text: 'Yes, completely', weight: 0 },
      { optionId: 'o2', text: 'Sometimes I feel pressured', weight: 1 },
      { optionId: 'o3', text: 'No, my boundaries are ignored', weight: 2 },
    ],
  },
];

const PC_ARTICLES = [
  {
    articleId: 'pc_001',
    topicId: 'pc_topic_child',
    audience: 'child',
    ageGroup: 'Ages 6–12',
    order: 1,
    title: 'My Body Belongs to Me (Physical Boundaries)',
    body: 'Your body belongs to you. Safe touches make you feel cared for and comfortable. If any touch, hug, or secret makes you feel confused or scared, you always have the right to say no and tell a trusted adult right away.',
    keyMessages: ['You can always say no to uncomfortable touches.', 'Safe adults never ask you to keep scary secrets.', 'It is never your fault if someone crosses a boundary.'],
  },
  {
    articleId: 'pc_002',
    topicId: 'pc_topic_child',
    audience: 'child',
    ageGroup: 'Ages 10–17',
    order: 2,
    title: 'Staying Safe Online & On Phones',
    body: 'Never feel pressured to share private photos, passwords, or your location online. If anyone sends uncomfortable messages, stop replying, save screenshots if safe, and tell a parent or trusted adult.',
    keyMessages: ['Keep passwords and private info private.', 'Block and tell a trusted adult if someone pressures you online.'],
  },
  {
    articleId: 'pc_003',
    topicId: 'pc_topic_child',
    audience: 'child',
    ageGroup: 'Ages 11–18',
    order: 3,
    title: 'Emotional Boundaries & Kind Friendships',
    body: 'Healthy friendships and relationships never rely on threats, embarrassment, or isolation. You deserve friends and peers who listen to you and respect your limits.',
    keyMessages: ['Real care respects your voice.', 'You never owe anyone discomfort to fit in.'],
  },
  {
    articleId: 'pc_004',
    topicId: 'pc_topic_caregiver',
    audience: 'caregiver',
    ageGroup: 'Caregivers',
    order: 1,
    title: 'Listening Calmly When a Child Opens Up',
    body: 'When a child shares a worry, your calm reaction matters most. Listen without interrupting, reassure them that you believe them, and remind them clearly that they are never to blame.',
    keyMessages: ['Stay calm and listen fully.', 'Say: "I believe you, and this is not your fault."', 'Protect their safety and seek professional support if needed.'],
  },
  {
    articleId: 'pc_005',
    topicId: 'pc_topic_caregiver',
    audience: 'caregiver',
    ageGroup: 'Caregivers',
    order: 2,
    title: 'Building Open Family Conversations',
    body: 'Talk about safety in small, everyday moments rather than one scary lecture. When children feel safe discussing small questions, they know they can come to you with bigger concerns too.',
    keyMessages: ['Keep communication warm and judgment-free.', 'Teach clear, age-appropriate words for boundaries.'],
  },
  {
    articleId: 'pc_006',
    topicId: 'pc_topic_caregiver',
    audience: 'caregiver',
    ageGroup: 'Mothers & Daughters',
    order: 3,
    title: 'Mother & Daughter Guide: Trust & Confidence',
    body: 'Helping daughters trust their instincts starts at home. Encourage her voice, affirm her right to say no respectfully, and ensure she always has a safe place to return.',
    keyMessages: ['Affirm her instincts early.', 'Model respectful boundaries at home.'],
  },
];

const SAFETY_SECTIONS = [
  {
    sectionId: 'sec_001',
    icon: '01',
    order: 1,
    title: 'Creating a Personal Safety Plan',
    summary: 'Identify safe places, trusted contacts, and essential items to keep ready.',
    body: 'A safety plan helps you think through calm options ahead of time: know a safe neighbor or relative you can go to, save key phone numbers, keep copies of IDs in a safe spot, and agree on a quiet code word with a friend.',
    disclaimer: 'Abuse is never the fault of the person experiencing it (SRS NFR-5.1).',
  },
  {
    sectionId: 'sec_002',
    icon: '02',
    order: 2,
    title: 'Digital & Phone Privacy',
    summary: 'Review app permissions, location sharing, and strong passcodes.',
    body: 'Check which apps or contacts have access to your live location, update your device passcode, enable two-factor authentication, and use Quick Exit when browsing sensitive resources on a shared device.',
    disclaimer: 'Abuse is never the fault of the person experiencing it (SRS NFR-5.1).',
  },
];

const HELP_SERVICES = [
  {
    serviceId: 'svc_001',
    name: 'National Women & Girls Support Line (Sample)',
    type: 'hotline',
    description: 'Confidential 24/7 phone listening, emotional grounding, and referral guidance.',
    contactMethod: '831 / +251 111 123 456 (Sample)',
    coverage: 'Nationwide',
    cost: 'Free',
    operatingHours: '24/7',
    isSample: true,
    lastChecked: 'Sample — Not yet verified',
  },
  {
    serviceId: 'svc_002',
    name: 'Hope Sanctuary Safe Shelter (Sample)',
    type: 'shelter',
    description: 'Temporary safe accommodation and care coordination for women and children.',
    contactMethod: 'Referral via helpline (Sample)',
    coverage: 'Addis Ababa & Regional Hubs',
    cost: 'Free',
    operatingHours: '24/7 Intake',
    isSample: true,
    lastChecked: 'Sample — Not yet verified',
  },
  {
    serviceId: 'svc_003',
    name: 'Women Legal Aid Collective (Sample)',
    type: 'legal',
    description: 'Information on protective orders, family rights, and legal documentation.',
    contactMethod: 'legal-sample@slanchi.org',
    coverage: 'Regional Clinics',
    cost: 'Free for eligible visitors',
    operatingHours: 'Mon–Fri, 8:30–17:00',
    isSample: true,
    lastChecked: 'Sample — Not yet verified',
  },
  {
    serviceId: 'svc_004',
    name: 'Calm Mind Counseling Center (Sample)',
    type: 'counselling',
    description: 'Trauma-informed individual and group counseling in a private setting.',
    contactMethod: '+251 115 000 222 (Sample)',
    coverage: 'In-person & Phone',
    cost: 'Sliding scale / Free',
    operatingHours: 'Mon–Sat, 9:00–18:00',
    isSample: true,
    lastChecked: 'Sample — Not yet verified',
  },
];

function ok(data) {
  return { data: { data, error: null } };
}

export function handleMockRequest(config) {
  const url = (config.url || '').split('?')[0];
  const method = (config.method || 'get').toLowerCase();
  const params = config.params || {};
  let body = {};
  if (config.data) {
    try {
      body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    } catch {
      body = {};
    }
  }

  // Auth
  if (url === '/auth/register' && method === 'post') {
    const newUser = {
      userId: `usr_${Date.now()}`,
      email: body.email || 'demo@slanchi.org',
      displayName: body.displayName || 'Slanchi Member',
      createdAt: new Date().toISOString(),
    };
    state.users.push(newUser);
    return ok(newUser);
  }
  if (url === '/auth/login' && method === 'post') {
    const email = (body.email || 'demo@slanchi.org').toLowerCase();
    const existing = state.users.find(u => u.email === email) || {
      userId: 'usr_demo',
      email,
      displayName: email.split('@')[0],
    };
    return ok({ token: 'mock_jwt_token', ...existing });
  }
  if (url === '/auth/me' && method === 'get') {
    const stored = localStorage.getItem('slanchi_user');
    return ok(stored ? JSON.parse(stored) : state.users[0]);
  }
  if (url === '/auth/logout' && method === 'post') {
    return ok({ message: 'Logged out.' });
  }

  // Learn
  if (url === '/learn/topics' && method === 'get') {
    return ok({ topics: TOPICS });
  }
  if (url.startsWith('/learn/topics/') && method === 'get') {
    const id = url.split('/').pop();
    const topic = TOPICS.find(t => t.topicId === id) || TOPICS[0];
    return ok(topic);
  }
  if (url.startsWith('/learn/lessons/') && method === 'get') {
    const id = url.split('/').pop();
    return ok(LESSONS[id] || LESSONS.lesson_001);
  }
  if (url.startsWith('/learn/scenarios/') && url.endsWith('/answer') && method === 'post') {
    const isCorrect = body.selectedOptionId === 'opt_a';
    return ok({
      selectedOptionId: body.selectedOptionId,
      isCorrect,
      explanation: isCorrect
        ? 'That is a caring, supportive response. Respecting personal autonomy and listening without blame creates safety.'
        : 'Pause and consider another angle: nobody deserves control, threats, or blame. Support starts with safety and respect.',
      supportiveNote: 'You are never alone, and help is always available.',
    });
  }
  if (url === '/learn/blog-posts' && method === 'get') {
    return ok({ posts: BLOG_POSTS });
  }
  if (url === '/learn/short-videos' && method === 'get') {
    return ok({ videos: SHORT_VIDEOS });
  }

  // Relationship Check
  if (url === '/relationship-check/questions' && method === 'get') {
    return ok({ questions: REFLECTION_QUESTIONS });
  }
  if (url === '/relationship-check/submit' && method === 'post') {
    const answers = body.answers || [];
    let score = 0;
    answers.forEach(a => {
      const q = REFLECTION_QUESTIONS.find(item => item.questionId === a.questionId);
      const opt = q?.options.find(o => o.optionId === a.selectedOptionId);
      if (opt) score += opt.weight;
    });
    const warningSigns = [];
    if (score >= 2) {
      warningSigns.push({
        category: 'Emotional Safety & Autonomy',
        description: 'Some of your answers suggest moments where you may not feel fully free or heard. This is gentle information to reflect on.',
      });
    }
    if (score >= 4) {
      warningSigns.push({
        category: 'Control & Respect',
        description: 'Feeling pressured, monitored, or fearful in a relationship is never your fault. Talking with a trusted supporter can help.',
      });
    }
    const entry = { reflectionId: `ref_${Date.now()}`, completedAt: new Date().toISOString() };
    state.reflections.unshift(entry);
    return ok({
      disclaimer: 'This private reflection is an awareness guide, not a clinical diagnosis or safety verdict (SRS NFR-2.1).',
      warningSigns,
      supportSteps: [
        'Take a calm breath and trust your own observations.',
        'Consider speaking privately with a trusted friend, family member, or counselor.',
        'Explore the Safety Toolkit or Get Help directory whenever you are ready.',
      ],
    });
  }
  if (url === '/relationship-check/history' && method === 'get') {
    return ok({ reflections: state.reflections });
  }

  // HerVoice
  if (url === '/hervoice/stories' && method === 'get') {
    const category = params.category;
    const filtered = category && category !== 'All Posts'
      ? state.stories.filter(s => s.category === category)
      : state.stories;
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 6;
    const start = (page - 1) * limit;
    return ok({
      stories: filtered.slice(start, start + limit),
      pagination: { page, limit, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / limit)) },
    });
  }
  if (url === '/hervoice/stories' && method === 'post') {
    const newStory = {
      storyId: `story_${Date.now()}`,
      title: body.title,
      body: body.body,
      excerpt: (body.body || '').slice(0, 140),
      category: body.category || 'Others',
      authorDisplay: body.displayOption === 'pseudonymous' ? 'Slanchi Member' : 'Anonymous',
      isOwnStory: true,
      commentsEnabled: body.commentsEnabled !== false,
      likes: 0,
      likedByMe: false,
      commentCount: 0,
      publishedAt: new Date().toISOString(),
      isSynthetic: true,
    };
    state.stories.unshift(newStory);
    return ok({ story: newStory, message: 'Story shared safely.' });
  }
  if (/^\/hervoice\/stories\/[^/]+$/.test(url) && method === 'get') {
    const id = url.split('/').pop();
    const story = state.stories.find(s => s.storyId === id) || state.stories[0];
    return ok({ ...story, comments: state.commentsByStory[story.storyId] || [] });
  }
  if (/^\/hervoice\/stories\/[^/]+$/.test(url) && method === 'patch') {
    const id = url.split('/').pop();
    const story = state.stories.find(s => s.storyId === id);
    if (story) story.commentsEnabled = Boolean(body.commentsEnabled);
    return ok({ commentsEnabled: story?.commentsEnabled ?? true });
  }
  if (/^\/hervoice\/stories\/[^/]+$/.test(url) && method === 'delete') {
    const id = url.split('/').pop();
    state.stories = state.stories.filter(s => s.storyId !== id);
    return ok({ deleted: true });
  }
  if (url.endsWith('/like') && method === 'post') {
    const id = url.split('/')[3];
    const story = state.stories.find(s => s.storyId === id);
    if (story) {
      story.likedByMe = !story.likedByMe;
      story.likes += story.likedByMe ? 1 : -1;
    }
    return ok({ likes: story?.likes || 0, likedByMe: story?.likedByMe || false });
  }
  if (url.endsWith('/comments') && method === 'post') {
    const id = url.split('/')[3];
    const text = (body.body || '').trim();
    const lower = text.toLowerCase();
    const isBlaming = lower.includes('fault') || lower.includes('deserve') || lower.includes('stupid') || lower.includes('why did you');
    if (isBlaming) {
      state.modLogs.unshift({
        id: `mod_${Date.now()}`,
        status: 'blocked',
        categoryLabel: 'Safety Shield',
        preview: text,
        reason: 'Blocked automatically because it may sound blaming or harmful.',
      });
      return ok({
        status: 'blocked',
        moderationNote: 'AI Safety Shield blocked this reply to protect survivors from blaming or harmful language.',
      });
    }
    const comment = {
      commentId: `cmt_${Date.now()}`,
      authorDisplay: 'You (Anonymous)',
      body: text,
      createdAt: new Date().toISOString(),
      status: 'approved',
    };
    state.commentsByStory[id] = [...(state.commentsByStory[id] || []), comment];
    const story = state.stories.find(s => s.storyId === id);
    if (story) story.commentCount += 1;
    state.modLogs.unshift({
      id: `mod_${Date.now()}`,
      status: 'approved',
      categoryLabel: 'Supportive Reply',
      preview: text,
      reason: 'Approved by AI Safety Shield — supportive and respectful.',
    });
    return ok({
      status: 'approved',
      comment,
      moderationNote: 'Reply published after passing AI Safety Shield.',
    });
  }
  if (url.endsWith('/report') && method === 'post') {
    return ok({ message: 'Thank you. This content has been flagged for review in this prototype.' });
  }
  if (url === '/hervoice/moderation-log' && method === 'get') {
    return ok({ logs: state.modLogs, aiEngine: 'Slanchi Safety Shield (Prototype)' });
  }

  // Community Chat
  if (url === '/community/session' && method === 'post') {
    return ok(state.chatSession);
  }
  if (url === '/community/session/profile' && method === 'patch') {
    state.chatSession.identityMode = body.identityMode || 'anonymous';
    state.chatSession.displayName = body.displayName || '';
    state.chatSession.displayLabel = body.identityMode === 'name' && body.displayName ? body.displayName : 'Anonymous';
    return ok(state.chatSession);
  }
  if (url === '/community/participants' && method === 'get') {
    return ok({ participants: state.chatParticipants });
  }
  if (url === '/community/messages' && method === 'get') {
    const type = params.type || 'group';
    if (type === 'direct') {
      const pid = params.participantId;
      return ok({ messages: state.directMessages[pid] || [] });
    }
    return ok({ messages: state.groupMessages });
  }
  if (url === '/community/messages' && method === 'post') {
    const text = (body.text || '').trim();
    const msg = {
      messageId: `msg_${Date.now()}`,
      senderId: state.chatSession.participantId,
      senderLabel: state.chatSession.displayLabel,
      text,
      createdAt: new Date().toISOString(),
    };
    if (body.type === 'direct' && body.participantId) {
      state.directMessages[body.participantId] = [...(state.directMessages[body.participantId] || []), msg];
    } else {
      state.groupMessages.push(msg);
    }
    return ok({ status: 'approved', message: msg });
  }

  // Parent-Child
  if (url === '/parent-child/topics/pc_topic_child/articles' && method === 'get') {
    return ok({ articles: PC_ARTICLES.filter(a => a.topicId === 'pc_topic_child') });
  }
  if (url === '/parent-child/topics/pc_topic_caregiver/articles' && method === 'get') {
    return ok({ articles: PC_ARTICLES.filter(a => a.topicId === 'pc_topic_caregiver') });
  }
  if (url.startsWith('/parent-child/articles/') && method === 'get') {
    const id = url.split('/').pop();
    return ok(PC_ARTICLES.find(a => a.articleId === id) || PC_ARTICLES[0]);
  }
  if (url === '/parent-child/questions' && method === 'post') {
    return ok({
      answer: 'Thank you for asking. Start gently in a calm moment, listen without interrupting, remind your child they are never to blame, and use clear words about body boundaries. (Prototype guidance)',
    });
  }

  // Safety Toolkit
  if (url === '/safety-toolkit/sections' && method === 'get') {
    return ok({ sections: SAFETY_SECTIONS });
  }
  if (url.startsWith('/safety-toolkit/sections/') && method === 'get') {
    const id = url.split('/').pop();
    return ok(SAFETY_SECTIONS.find(s => s.sectionId === id) || SAFETY_SECTIONS[0]);
  }
  if (url === '/safety-toolkit/report' && method === 'post') {
    return ok({
      reportId: `rep_${Date.now()}`,
      notice: 'Prototype only: your report details are not saved or sent anywhere. In an emergency, contact local emergency services directly.',
    });
  }

  // Get Help
  if (url === '/get-help/services' && method === 'get') {
    let filtered = HELP_SERVICES;
    if (params.type && params.type !== 'all') filtered = filtered.filter(s => s.type === params.type);
    if (params.free === 'true') filtered = filtered.filter(s => s.cost.toLowerCase().includes('free'));
    return ok({ services: filtered });
  }
  if (url === '/get-help/support-chat' && method === 'post') {
    const isLegal = body.mode === 'legal';
    return ok({
      reply: isLegal
        ? 'Thank you for reaching out. In Ethiopia and many regions, options can include documenting incidents safely, seeking protective orders, or consulting a free legal aid clinic. (Prototype Legal Options Guide — informational only.)'
        : 'I hear you, and it makes complete sense to feel overwhelmed. Take a slow breath right now — you deserve safety and gentle support, and none of this is your fault. Would you like to explore local helpline options?',
      disclaimer: isLegal
        ? 'Prototype Legal Options Guide — informational only, not formal legal advice.'
        : 'Prototype Support Check-in — not a substitute for professional mental health care.',
    });
  }
  if (url === '/get-help/contact' && method === 'post') {
    return ok({ status: 'received' });
  }

  return ok({});
}
