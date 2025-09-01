import { Router } from 'express';
import { users } from '../data/mockData.js';

const router = Router();

// Get all users
router.get('/', (req, res) => {
  const { search, limit = 20, page = 1 } = req.query;
  
  let filteredUsers = [...users];
  
  // Search functionality
  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    filteredUsers = filteredUsers.filter(user => 
      user.firstName.toLowerCase().includes(searchLower) ||
      user.lastName.toLowerCase().includes(searchLower) ||
      user.role.toLowerCase().includes(searchLower) ||
      user.company.toLowerCase().includes(searchLower)
    );
  }
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
  
  res.json({
    users: paginatedUsers,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(filteredUsers.length / Number(limit)),
      totalUsers: filteredUsers.length,
      hasNext: endIndex < filteredUsers.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get user by ID
router.get('/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ user });
});

// Update user profile
router.put('/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const updatedUser = { ...users[userIndex], ...req.body, updatedAt: new Date().toISOString() };
  users[userIndex] = updatedUser;
  
  res.json({ 
    message: 'User updated successfully',
    user: updatedUser 
  });
});

// Delete user
router.delete('/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  users.splice(userIndex, 1);
  
  res.json({ message: 'User deleted successfully' });
});

export default router;
