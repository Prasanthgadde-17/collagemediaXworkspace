// Mock data that matches the frontend components exactly

export const users = [
  {
    id: 1,
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    role: "Senior Full Stack Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    joined: "March 2020",
    avatar: "/placeholder.svg",
    connections: 324,
    posts: 42,
    articles: 8,
    profileViews: 156,
    jobMatches: 23,
    skillEndorsements: 12,
    skills: ["JavaScript", "TypeScript", "React", "Node.js", "Python", "AWS", "Docker", "GraphQL"],
    about: "Passionate full stack developer with 5+ years of experience building scalable web applications. Expertise in React, Node.js, and cloud technologies. Love mentoring junior developers and contributing to open source projects.",
    experiences: [
      {
        title: "Senior Full Stack Developer",
        company: "TechCorp Inc.",
        location: "San Francisco, CA",
        duration: "2022 - Present",
        description: "Leading development of scalable web applications using React and Node.js. Mentoring junior developers and implementing best practices."
      },
      {
        title: "Full Stack Developer",
        company: "StartupXYZ",
        location: "Remote",
        duration: "2020 - 2022",
        description: "Built and maintained multiple client projects using modern web technologies. Collaborated with cross-functional teams to deliver high-quality solutions."
      }
    ],
    education: [
      {
        degree: "Bachelor of Science in Computer Science",
        school: "Stanford University",
        year: "2016 - 2020",
        gpa: "3.8 GPA"
      }
    ],
    certifications: [
      { name: "AWS Certified Developer", issuer: "Amazon Web Services", year: "2023" },
      { name: "React Professional Certificate", issuer: "Meta", year: "2022" },
      { name: "Google Cloud Professional", issuer: "Google", year: "2022" }
    ]
  }
];

export const feedPosts = [
  {
    id: 1,
    author: "Sarah Chen",
    role: "Senior Software Engineer at Google",
    time: "2h",
    content: "Just completed a fascinating project using React and TypeScript! The developer experience has improved tremendously. What's your favorite tech stack for 2024?",
    likes: 42,
    comments: 8,
    shares: 3,
    liked: false,
    image: null,
    tags: ["react", "typescript", "webdev"]
  },
  {
    id: 2,
    author: "Michael Rodriguez",
    role: "Product Manager at Meta",
    time: "4h",
    content: "Excited to announce that we're hiring 5 new junior developers! Remote work available. Looking for passionate individuals who love solving complex problems.",
    likes: 128,
    comments: 24,
    shares: 15,
    liked: true,
    image: null,
    tags: ["hiring", "remote", "career"]
  },
  {
    id: 3,
    author: "Emily Davis",
    role: "UX Designer at Figma",
    time: "6h",
    content: "Design systems are not just about components - they're about creating a shared language between design and development teams. Here's how we've built a design system that scales across 50+ products at Figma.",
    likes: 234,
    comments: 67,
    shares: 34,
    liked: false,
    image: null,
    tags: ["designsystems", "ux", "collaboration"]
  }
];

export const jobListings = [
  {
    id: 1,
    title: "Senior React Developer",
    company: "Airbnb",
    location: "San Francisco, CA",
    type: "Full-time",
    experience: "5+ years",
    salary: "$140k - $180k",
    posted: "2 days ago",
    applicants: 47,
    description: "We're looking for a passionate Senior React Developer to join our platform team. You'll be working on features that millions of users interact with daily.",
    skills: ["React", "TypeScript", "Node.js", "GraphQL"],
    remote: false,
    company_logo: "A"
  },
  {
    id: 2,
    title: "Full Stack Engineer",
    company: "Stripe",
    location: "Remote",
    type: "Full-time",
    experience: "3+ years",
    salary: "$120k - $160k",
    posted: "1 week ago",
    applicants: 23,
    description: "Join our payments platform team to build the financial infrastructure for the internet. Work with cutting-edge technology and talented engineers.",
    skills: ["JavaScript", "Python", "AWS", "Docker"],
    remote: true,
    company_logo: "S"
  },
  {
    id: 3,
    title: "Frontend Developer",
    company: "Spotify",
    location: "New York, NY",
    type: "Full-time",
    experience: "2+ years",
    salary: "$100k - $130k",
    posted: "3 days ago",
    applicants: 82,
    description: "Help us create amazing user experiences for millions of music lovers worldwide. Work on our web platform and contribute to product innovation.",
    skills: ["React", "CSS", "JavaScript", "Testing"],
    remote: false,
    company_logo: "S"
  },
  {
    id: 4,
    title: "DevOps Engineer",
    company: "Netflix",
    location: "Los Angeles, CA",
    type: "Full-time",
    experience: "4+ years",
    salary: "$130k - $170k",
    posted: "5 days ago",
    applicants: 31,
    description: "Scale our infrastructure to serve 200M+ subscribers globally. Work with cutting-edge cloud technologies and automation tools.",
    skills: ["AWS", "Kubernetes", "Docker", "Python"],
    remote: true,
    company_logo: "N"
  },
  {
    id: 5,
    title: "Product Designer",
    company: "Figma",
    location: "Remote",
    type: "Full-time",
    experience: "3+ years",
    salary: "$110k - $150k",
    posted: "1 day ago",
    applicants: 156,
    description: "Design the future of collaborative design tools. Work closely with engineers and product managers to create intuitive user experiences.",
    skills: ["Figma", "Prototyping", "User Research", "Design Systems"],
    remote: true,
    company_logo: "F"
  },
  {
    id: 6,
    title: "Backend Engineer",
    company: "Discord",
    location: "San Francisco, CA",
    type: "Full-time",
    experience: "4+ years",
    salary: "$125k - $165k",
    posted: "4 days ago",
    applicants: 67,
    description: "Build the backend systems that power communication for millions of communities. Work with real-time messaging, voice, and video technologies.",
    skills: ["Go", "Python", "PostgreSQL", "Redis"],
    remote: false,
    company_logo: "D"
  }
];

export const conversations = [
  {
    id: 1,
    name: "Sarah Chen",
    avatar: "/placeholder.svg",
    lastMessage: "Thanks for the feedback on the project proposal!",
    timestamp: "2m ago",
    unread: 2,
    online: true,
    role: "Senior Developer"
  },
  {
    id: 2,
    name: "Marcus Rodriguez",
    avatar: "/placeholder.svg",
    lastMessage: "The client meeting went well. Let's discuss next steps.",
    timestamp: "15m ago",
    unread: 0,
    online: true,
    role: "Product Manager"
  },
  {
    id: 3,
    name: "Emily Watson",
    avatar: "/placeholder.svg",
    lastMessage: "Can you review the latest design mockups?",
    timestamp: "1h ago",
    unread: 1,
    online: false,
    role: "UX Designer"
  },
  {
    id: 4,
    name: "Development Team",
    avatar: "/placeholder.svg",
    lastMessage: "Alex: The new feature is ready for testing",
    timestamp: "2h ago",
    unread: 5,
    online: false,
    role: "Group Chat",
    isGroup: true
  },
  {
    id: 5,
    name: "Lisa Park",
    avatar: "/placeholder.svg",
    lastMessage: "Great job on the presentation today!",
    timestamp: "3h ago",
    unread: 0,
    online: false,
    role: "Team Lead"
  }
];

export const messages = [
  {
    id: 1,
    sender: "Sarah Chen",
    content: "Hey! I reviewed your project proposal and it looks really solid. The technical architecture section is particularly well thought out.",
    timestamp: "10:30 AM",
    isMe: false
  },
  {
    id: 2,
    sender: "Me",
    content: "Thank you! I spent a lot of time on that section. Did you have any specific feedback or suggestions for improvement?",
    timestamp: "10:32 AM",
    isMe: true
  },
  {
    id: 3,
    sender: "Sarah Chen",
    content: "Overall it's great. I think we could strengthen the timeline section a bit more. Maybe add some buffer time for testing phases?",
    timestamp: "10:35 AM",
    isMe: false
  },
  {
    id: 4,
    sender: "Me",
    content: "That makes perfect sense. I'll add additional testing phases and some contingency time. Should I also include user acceptance testing?",
    timestamp: "10:37 AM",
    isMe: true
  },
  {
    id: 5,
    sender: "Sarah Chen",
    content: "Absolutely! UAT is crucial for this type of project. Also, consider adding a pilot phase before full rollout.",
    timestamp: "10:40 AM",
    isMe: false
  },
  {
    id: 6,
    sender: "Sarah Chen",
    content: "Thanks for the feedback on the project proposal!",
    timestamp: "10:42 AM",
    isMe: false
  }
];

export const techNews = [
  {
    title: "OpenAI Announces GPT-5 with Revolutionary Capabilities",
    source: "TechCrunch",
    time: "3h ago",
    category: "AI"
  },
  {
    title: "React 19 Beta Released with Exciting New Features",
    source: "React Blog",
    time: "6h ago",
    category: "Development"
  },
  {
    title: "Microsoft Acquires AI Startup for $10 Billion",
    source: "Tech News",
    time: "8h ago",
    category: "Business"
  },
  {
    title: "New Cybersecurity Framework Released by NIST",
    source: "Security Weekly",
    time: "12h ago",
    category: "Security"
  }
];

export const communityPosts = [
  {
    id: 1,
    author: "Sarah Chen",
    role: "Senior Software Engineer at Google",
    time: "2h",
    content: "Just shipped a new feature that reduces page load time by 40%! The power of optimizing bundle sizes and lazy loading. What performance optimization techniques have made the biggest impact in your projects?",
    likes: 127,
    comments: 23,
    shares: 8,
    liked: false,
    image: null,
    tags: ["performance", "webdev", "optimization"]
  },
  {
    id: 2,
    author: "Michael Rodriguez",
    role: "Product Manager at Meta",
    time: "4h",
    content: "Exciting announcement! Our team is hiring 5 new junior developers for our React Native team. We're looking for passionate individuals who want to make an impact on mobile experiences for billions of users. Remote work welcome!",
    likes: 89,
    comments: 45,
    shares: 22,
    liked: true,
    image: null,
    tags: ["hiring", "reactnative", "remote"]
  },
  {
    id: 3,
    author: "Emily Davis",
    role: "UX Designer at Figma",
    time: "6h",
    content: "Design systems are not just about components - they're about creating a shared language between design and development teams. Here's how we've built a design system that scales across 50+ products at Figma.",
    likes: 234,
    comments: 67,
    shares: 34,
    liked: false,
    image: null,
    tags: ["designsystems", "ux", "collaboration"]
  }
];

export const trendingTopics = [
  { tag: "react19", posts: 142 },
  { tag: "ai", posts: 89 },
  { tag: "webdev", posts: 76 },
  { tag: "career", posts: 54 },
  { tag: "opensource", posts: 43 }
];

export const popularGroups = [
  { name: "React Developers", members: "45.2k", category: "Technology" },
  { name: "UX Design Community", members: "32.1k", category: "Design" },
  { name: "Startup Founders", members: "28.9k", category: "Business" },
  { name: "Data Science Hub", members: "67.3k", category: "Data" }
];

export const peopleData = [
  {
    id: 1,
    name: "Alex Thompson",
    role: "Senior Full Stack Developer",
    company: "TechCorp",
    location: "San Francisco, CA",
    avatar: "/placeholder.svg",
    skills: ["React", "Node.js", "TypeScript", "AWS"],
    mutualConnections: 12,
    isFollowing: false
  },
  {
    id: 2,
    name: "Maya Patel",
    role: "Product Designer",
    company: "Design Studio",
    location: "New York, NY",
    avatar: "/placeholder.svg",
    skills: ["Figma", "UI/UX", "Prototyping", "User Research"],
    mutualConnections: 8,
    isFollowing: true
  },
  {
    id: 3,
    name: "David Kim",
    role: "DevOps Engineer",
    company: "CloudTech",
    location: "Seattle, WA",
    avatar: "/placeholder.svg",
    skills: ["Docker", "Kubernetes", "CI/CD", "Terraform"],
    mutualConnections: 15,
    isFollowing: false
  },
  {
    id: 4,
    name: "Jennifer Walsh",
    role: "Data Scientist",
    company: "AI Innovations",
    location: "Boston, MA",
    avatar: "/placeholder.svg",
    skills: ["Python", "Machine Learning", "TensorFlow", "Statistics"],
    mutualConnections: 6,
    isFollowing: false
  }
];

export const companiesData = [
  {
    id: 1,
    name: "TechCorp",
    industry: "Technology",
    size: "1,000-5,000 employees",
    location: "San Francisco, CA",
    logo: "/placeholder.svg",
    description: "Leading technology company focused on innovative solutions",
    openPositions: 23,
    followers: "45.2k",
    isFollowing: false
  },
  {
    id: 2,
    name: "AI Innovations",
    industry: "Artificial Intelligence",
    size: "100-500 employees",
    location: "Boston, MA",
    logo: "/placeholder.svg",
    description: "Pioneering AI research and development company",
    openPositions: 12,
    followers: "18.7k",
    isFollowing: true
  },
  {
    id: 3,
    name: "Green Energy Solutions",
    industry: "Renewable Energy",
    size: "500-1,000 employees",
    location: "Austin, TX",
    logo: "/placeholder.svg",
    description: "Sustainable energy technology and consulting",
    openPositions: 8,
    followers: "32.1k",
    isFollowing: false
  }
];

export const eventsData = [
  {
    id: 1,
    title: "Tech Leaders Summit 2024",
    date: "March 15, 2024",
    location: "San Francisco, CA",
    attendees: "500+",
    category: "Conference",
    description: "Join industry leaders for insights on the future of technology"
  },
  {
    id: 2,
    title: "React Community Meetup",
    date: "March 20, 2024",
    location: "Virtual",
    attendees: "200+",
    category: "Meetup",
    description: "Monthly meetup for React developers to share knowledge"
  }
];

export const suggestedConnections = [
  { name: "Alex Johnson", role: "Full Stack Developer", company: "Stripe", mutualConnections: 12 },
  { name: "Emma Davis", role: "UX Designer", company: "Figma", mutualConnections: 8 },
  { name: "David Kim", role: "Data Scientist", company: "Netflix", mutualConnections: 15 }
];

export const jobRecommendations = [
  {
    title: "Senior React Developer",
    company: "Airbnb",
    location: "San Francisco, CA",
    type: "Full-time",
    posted: "2 days ago",
    applicants: 47,
  },
  {
    title: "Product Designer",
    company: "Spotify",
    location: "Remote",
    type: "Full-time", 
    posted: "1 week ago",
    applicants: 23,
  }
];
