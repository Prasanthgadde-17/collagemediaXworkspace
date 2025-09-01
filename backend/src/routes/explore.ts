import { Router } from 'express';
import { peopleData, companiesData, eventsData } from '../data/mockData.js';

const router = Router();

// Get all people with filters
router.get('/people', (req, res) => {
  const { 
    search, 
    location, 
    skills, 
    company,
    limit = 20, 
    page = 1 
  } = req.query;
  
  let filteredPeople = [...peopleData];
  
  // Search functionality
  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    filteredPeople = filteredPeople.filter(person => 
      person.name.toLowerCase().includes(searchLower) ||
      person.role.toLowerCase().includes(searchLower) ||
      person.company.toLowerCase().includes(searchLower)
    );
  }
  
  // Location filter
  if (location && typeof location === 'string') {
    filteredPeople = filteredPeople.filter(person => 
      person.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  
  // Skills filter
  if (skills && typeof skills === 'string') {
    const skillArray = skills.split(',').map(skill => skill.trim().toLowerCase());
    filteredPeople = filteredPeople.filter(person => 
      person.skills.some(skill => skillArray.includes(skill.toLowerCase()))
    );
  }
  
  // Company filter
  if (company && typeof company === 'string') {
    filteredPeople = filteredPeople.filter(person => 
      person.company.toLowerCase().includes(company.toLowerCase())
    );
  }
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedPeople = filteredPeople.slice(startIndex, endIndex);
  
  res.json({
    people: paginatedPeople,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(filteredPeople.length / Number(limit)),
      totalPeople: filteredPeople.length,
      hasNext: endIndex < filteredPeople.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get person by ID
router.get('/people/:id', (req, res) => {
  const personId = parseInt(req.params.id);
  const person = peopleData.find(p => p.id === personId);
  
  if (!person) {
    return res.status(404).json({ error: 'Person not found' });
  }
  
  res.json({ person });
});

// Follow/unfollow person
router.post('/people/:id/follow', (req, res) => {
  const personId = parseInt(req.params.id);
  const { action, userId } = req.body;
  
  if (!action || !userId) {
    return res.status(400).json({ error: 'Action and userId are required' });
  }
  
  const person = peopleData.find(p => p.id === personId);
  
  if (!person) {
    return res.status(404).json({ error: 'Person not found' });
  }
  
  if (action === 'follow') {
    person.isFollowing = true;
    res.json({ message: 'Successfully followed person', person });
  } else if (action === 'unfollow') {
    person.isFollowing = false;
    res.json({ message: 'Successfully unfollowed person', person });
  } else {
    res.status(400).json({ error: 'Invalid action. Use "follow" or "unfollow"' });
  }
});

// Get all companies with filters
router.get('/companies', (req, res) => {
  const { 
    search, 
    industry, 
    location, 
    size,
    limit = 20, 
    page = 1 
  } = req.query;
  
  let filteredCompanies = [...companiesData];
  
  // Search functionality
  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    filteredCompanies = filteredCompanies.filter(company => 
      company.name.toLowerCase().includes(searchLower) ||
      company.description.toLowerCase().includes(searchLower)
    );
  }
  
  // Industry filter
  if (industry && typeof industry === 'string') {
    filteredCompanies = filteredCompanies.filter(company => 
      company.industry.toLowerCase() === industry.toLowerCase()
    );
  }
  
  // Location filter
  if (location && typeof location === 'string') {
    filteredCompanies = filteredCompanies.filter(company => 
      company.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  
  // Size filter
  if (size && typeof size === 'string') {
    filteredCompanies = filteredCompanies.filter(company => 
      company.size.toLowerCase().includes(size.toLowerCase())
    );
  }
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedCompanies = filteredCompanies.slice(startIndex, endIndex);
  
  res.json({
    companies: paginatedCompanies,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(filteredCompanies.length / Number(limit)),
      totalCompanies: filteredCompanies.length,
      hasNext: endIndex < filteredCompanies.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get company by ID
router.get('/companies/:id', (req, res) => {
  const companyId = parseInt(req.params.id);
  const company = companiesData.find(c => c.id === companyId);
  
  if (!company) {
    return res.status(404).json({ error: 'Company not found' });
  }
  
  res.json({ company });
});

// Follow/unfollow company
router.post('/companies/:id/follow', (req, res) => {
  const companyId = parseInt(req.params.id);
  const { action, userId } = req.body;
  
  if (!action || !userId) {
    return res.status(400).json({ error: 'Action and userId are required' });
  }
  
  const company = companiesData.find(c => c.id === companyId);
  
  if (!company) {
    return res.status(404).json({ error: 'Company not found' });
  }
  
  if (action === 'follow') {
    company.isFollowing = true;
    res.json({ message: 'Successfully followed company', company });
  } else if (action === 'unfollow') {
    company.isFollowing = false;
    res.json({ message: 'Successfully unfollowed company', company });
  } else {
    res.status(400).json({ error: 'Invalid action. Use "follow" or "unfollow"' });
  }
});

// Get all events
router.get('/events', (req, res) => {
  const { 
    search, 
    location, 
    category,
    limit = 20, 
    page = 1 
  } = req.query;
  
  let filteredEvents = [...eventsData];
  
  // Search functionality
  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    filteredEvents = filteredEvents.filter(event => 
      event.title.toLowerCase().includes(searchLower) ||
      event.description.toLowerCase().includes(searchLower)
    );
  }
  
  // Location filter
  if (location && typeof location === 'string') {
    filteredEvents = filteredEvents.filter(event => 
      event.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  
  // Category filter
  if (category && typeof category === 'string') {
    filteredEvents = filteredEvents.filter(event => 
      event.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedEvents = filteredEvents.slice(startIndex, endIndex);
  
  res.json({
    events: paginatedEvents,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(filteredEvents.length / Number(limit)),
      totalEvents: filteredEvents.length,
      hasNext: endIndex < filteredEvents.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get event by ID
router.get('/events/:id', (req, res) => {
  const eventId = parseInt(req.params.id);
  const event = eventsData.find(e => e.id === eventId);
  
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  
  res.json({ event });
});

// RSVP to event
router.post('/events/:id/rsvp', (req, res) => {
  const eventId = parseInt(req.params.id);
  const { action, userId } = req.body;
  
  if (!action || !userId) {
    return res.status(400).json({ error: 'Action and userId are required' });
  }
  
  const event = eventsData.find(e => e.id === eventId);
  
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  
  // In real app, this would update event RSVPs
  res.json({ 
    message: `Successfully ${action}ed event`,
    event 
  });
});

// Get explore statistics
router.get('/stats', (req, res) => {
  res.json({
    totalPeople: peopleData.length,
    totalCompanies: companiesData.length,
    totalEvents: eventsData.length,
    totalFollowers: peopleData.filter(p => p.isFollowing).length + 
                   companiesData.filter(c => c.isFollowing).length
  });
});

// Search across all explore categories
router.get('/search', (req, res) => {
  const { query, category, limit = 20 } = req.query;
  
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Search query is required' });
  }
  
  const searchLower = query.toLowerCase();
  let results: any = {};
  
  if (!category || category === 'people') {
    const peopleResults = peopleData.filter(person => 
      person.name.toLowerCase().includes(searchLower) ||
      person.role.toLowerCase().includes(searchLower) ||
      person.company.toLowerCase().includes(searchLower)
    );
    results.people = peopleResults.slice(0, Number(limit));
  }
  
  if (!category || category === 'companies') {
    const companiesResults = companiesData.filter(company => 
      company.name.toLowerCase().includes(searchLower) ||
      company.description.toLowerCase().includes(searchLower)
    );
    results.companies = companiesResults.slice(0, Number(limit));
  }
  
  if (!category || category === 'events') {
    const eventsResults = eventsData.filter(event => 
      event.title.toLowerCase().includes(searchLower) ||
      event.description.toLowerCase().includes(searchLower)
    );
    results.events = eventsResults.slice(0, Number(limit));
  }
  
  res.json({ results });
});

export default router;
