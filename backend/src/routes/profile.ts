import { Router } from 'express';
import { users } from '../data/mockData.js';

const router = Router();

// Get user profile by ID
router.get('/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Return profile data without sensitive information
  const { password, ...profileData } = user;
  
  res.json({ profile: profileData });
});

// Update user profile
router.put('/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const allowedFields = [
    'firstName', 'lastName', 'role', 'company', 'location', 
    'about', 'skills', 'experiences', 'education', 'certifications'
  ];
  
  const updates: any = {};
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });
  
  updates.updatedAt = new Date().toISOString();
  
  const updatedUser = { ...users[userIndex], ...updates };
  users[userIndex] = updatedUser;
  
  const { password, ...profileData } = updatedUser;
  
  res.json({
    message: 'Profile updated successfully',
    profile: profileData
  });
});

// Get user skills
router.get('/:id/skills', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ skills: user.skills });
});

// Add skill to user profile
router.post('/:id/skills', (req, res) => {
  const userId = parseInt(req.params.id);
  const { skill } = req.body;
  
  if (!skill) {
    return res.status(400).json({ error: 'Skill is required' });
  }
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  if (!users[userIndex].skills.includes(skill)) {
    users[userIndex].skills.push(skill);
  }
  
  res.json({
    message: 'Skill added successfully',
    skills: users[userIndex].skills
  });
});

// Remove skill from user profile
router.delete('/:id/skills/:skill', (req, res) => {
  const userId = parseInt(req.params.id);
  const skill = req.params.skill;
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const skillIndex = users[userIndex].skills.indexOf(skill);
  
  if (skillIndex === -1) {
    return res.status(404).json({ error: 'Skill not found' });
  }
  
  users[userIndex].skills.splice(skillIndex, 1);
  
  res.json({
    message: 'Skill removed successfully',
    skills: users[userIndex].skills
  });
});

// Get user experience
router.get('/:id/experience', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ experiences: user.experiences });
});

// Add experience to user profile
router.post('/:id/experience', (req, res) => {
  const userId = parseInt(req.params.id);
  const { title, company, location, duration, description } = req.body;
  
  if (!title || !company || !location || !duration || !description) {
    return res.status(400).json({ 
      error: 'Title, company, location, duration, and description are required' 
    });
  }
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const newExperience = {
    title,
    company,
    location,
    duration,
    description
  };
  
  users[userIndex].experiences.push(newExperience);
  
  res.status(201).json({
    message: 'Experience added successfully',
    experience: newExperience
  });
});

// Get user education
router.get('/:id/education', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ education: user.education });
});

// Add education to user profile
router.post('/:id/education', (req, res) => {
  const userId = parseInt(req.params.id);
  const { degree, school, year, gpa } = req.body;
  
  if (!degree || !school || !year) {
    return res.status(400).json({ 
      error: 'Degree, school, and year are required' 
    });
  }
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const newEducation = {
    degree,
    school,
    year,
    gpa: gpa || null
  };
  
  users[userIndex].education.push(newEducation);
  
  res.status(201).json({
    message: 'Education added successfully',
    education: newEducation
  });
});

// Get user certifications
router.get('/:id/certifications', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ certifications: user.certifications });
});

// Add certification to user profile
router.post('/:id/certifications', (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, issuer, year } = req.body;
  
  if (!name || !issuer || !year) {
    return res.status(400).json({ 
      error: 'Name, issuer, and year are required' 
    });
  }
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const newCertification = {
    name,
    issuer,
    year
  };
  
  users[userIndex].certifications.push(newCertification);
  
  res.status(201).json({
    message: 'Certification added successfully',
    certification: newCertification
  });
});

export default router;
