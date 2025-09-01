import { Router } from 'express';
import { jobListings, jobRecommendations } from '../data/mockData.js';

const router = Router();

// Get all job listings with filters
router.get('/', (req, res) => {
  const { 
    search, 
    location, 
    type, 
    experience, 
    remote, 
    skills,
    limit = 20, 
    page = 1,
    sort = 'recent'
  } = req.query;
  
  let filteredJobs = [...jobListings];
  
  // Search functionality
  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    filteredJobs = filteredJobs.filter(job => 
      job.title.toLowerCase().includes(searchLower) ||
      job.company.toLowerCase().includes(searchLower) ||
      job.skills.some(skill => skill.toLowerCase().includes(searchLower))
    );
  }
  
  // Location filter
  if (location && typeof location === 'string') {
    if (location === 'remote') {
      filteredJobs = filteredJobs.filter(job => job.remote);
    } else {
      filteredJobs = filteredJobs.filter(job => 
        job.location.toLowerCase().includes(location.toLowerCase())
      );
    }
  }
  
  // Job type filter
  if (type && typeof type === 'string') {
    filteredJobs = filteredJobs.filter(job => 
      job.type.toLowerCase() === type.toLowerCase()
    );
  }
  
  // Experience filter
  if (experience && typeof experience === 'string') {
    filteredJobs = filteredJobs.filter(job => 
      job.experience.toLowerCase().includes(experience.toLowerCase())
    );
  }
  
  // Remote filter
  if (remote !== undefined) {
    const isRemote = remote === 'true';
    filteredJobs = filteredJobs.filter(job => job.remote === isRemote);
  }
  
  // Skills filter
  if (skills && typeof skills === 'string') {
    const skillArray = skills.split(',').map(skill => skill.trim().toLowerCase());
    filteredJobs = filteredJobs.filter(job => 
      job.skills.some(skill => skillArray.includes(skill.toLowerCase()))
    );
  }
  
  // Sorting
  switch (sort) {
    case 'salary':
      filteredJobs.sort((a, b) => {
        const aSalary = parseInt(a.salary.replace(/[^0-9]/g, ''));
        const bSalary = parseInt(b.salary.replace(/[^0-9]/g, ''));
        return bSalary - aSalary;
      });
      break;
    case 'company':
      filteredJobs.sort((a, b) => a.company.localeCompare(b.company));
      break;
    case 'recent':
    default:
      // Already sorted by most recent
      break;
  }
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedJobs = filteredJobs.slice(startIndex, endIndex);
  
  res.json({
    jobs: paginatedJobs,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(filteredJobs.length / Number(limit)),
      totalJobs: filteredJobs.length,
      hasNext: endIndex < filteredJobs.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get job by ID
router.get('/:id', (req, res) => {
  const jobId = parseInt(req.params.id);
  const job = jobListings.find(j => j.id === jobId);
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  
  res.json({ job });
});

// Get job recommendations for user
router.get('/recommendations/user/:userId', (req, res) => {
  // In real app, this would use ML to recommend jobs based on user profile
  res.json({ recommendations: jobRecommendations });
});

// Apply for a job
router.post('/:id/apply', (req, res) => {
  const jobId = parseInt(req.params.id);
  const { userId, coverLetter, resume } = req.body;
  
  if (!userId || !coverLetter || !resume) {
    return res.status(400).json({ error: 'User ID, cover letter, and resume are required' });
  }
  
  const job = jobListings.find(j => j.id === jobId);
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  
  // In real app, save application to database
  job.applicants += 1;
  
  res.json({
    message: 'Application submitted successfully',
    jobId,
    applicationId: Math.random().toString(36).substr(2, 9)
  });
});

// Get job statistics
router.get('/stats/overview', (req, res) => {
  const totalJobs = jobListings.length;
  const remoteJobs = jobListings.filter(job => job.remote).length;
  const newThisWeek = jobListings.filter(job => 
    job.posted.includes('day') || job.posted.includes('week')
  ).length;
  
  res.json({
    totalJobs,
    newThisWeek,
    remoteJobs,
    totalApplicants: jobListings.reduce((sum, job) => sum + job.applicants, 0)
  });
});

// Get popular skills
router.get('/skills/popular', (req, res) => {
  const skillCounts: { [key: string]: number } = {};
  
  jobListings.forEach(job => {
    job.skills.forEach(skill => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });
  
  const popularSkills = Object.entries(skillCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([skill, count]) => ({ skill, count }));
  
  res.json({ popularSkills });
});

export default router;
