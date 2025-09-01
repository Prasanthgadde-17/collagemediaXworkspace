import { Router } from 'express';
import { suggestedConnections, users } from '../data/mockData.js';

const router = Router();

// Get suggested connections for a user
router.get('/suggested/:userId', (req, res) => {
  const userId = parseInt(req.params.id);
  
  // In real app, this would use ML to suggest connections based on:
  // - Mutual connections
  // - Similar skills
  // - Same company/industry
  // - Location proximity
  
  res.json({ 
    suggestedConnections,
    totalSuggestions: suggestedConnections.length
  });
});

// Get user's connections
router.get('/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const { limit = 20, page = 1 } = req.query;
  
  // Mock connections data - in real app this would come from database
  const mockConnections = [
    {
      id: 2,
      firstName: "Sarah",
      lastName: "Chen",
      role: "Senior Software Engineer",
      company: "Google",
      avatar: "/placeholder.svg",
      mutualConnections: 8,
      connectedSince: "2023-06-15"
    },
    {
      id: 3,
      firstName: "Michael",
      lastName: "Rodriguez",
      role: "Product Manager",
      company: "Meta",
      avatar: "/placeholder.svg",
      mutualConnections: 12,
      connectedSince: "2023-05-20"
    }
  ];
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedConnections = mockConnections.slice(startIndex, endIndex);
  
  res.json({
    connections: paginatedConnections,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(mockConnections.length / Number(limit)),
      totalConnections: mockConnections.length,
      hasNext: endIndex < mockConnections.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Send connection request
router.post('/request', (req, res) => {
  const { fromUserId, toUserId, message } = req.body;
  
  if (!fromUserId || !toUserId) {
    return res.status(400).json({ error: 'From and to user IDs are required' });
  }
  
  // In real app, this would:
  // - Check if users exist
  // - Check if connection already exists
  // - Save connection request to database
  // - Send notification to recipient
  
  res.status(201).json({
    message: 'Connection request sent successfully',
    requestId: Math.random().toString(36).substr(2, 9)
  });
});

// Accept connection request
router.post('/accept/:requestId', (req, res) => {
  const { requestId } = req.params;
  const { userId } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  // In real app, this would:
  // - Verify request exists and belongs to user
  // - Create connection between users
  // - Remove connection request
  // - Send notification to requester
  
  res.json({
    message: 'Connection request accepted successfully'
  });
});

// Decline connection request
router.post('/decline/:requestId', (req, res) => {
  const { requestId } = req.params;
  const { userId } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  // In real app, this would:
  // - Verify request exists and belongs to user
  // - Remove connection request
  // - Send notification to requester
  
  res.json({
    message: 'Connection request declined successfully'
  });
});

// Remove connection
router.delete('/:userId/:connectionId', (req, res) => {
  const { userId, connectionId } = req.params;
  
  // In real app, this would:
  // - Verify user owns the connection
  // - Remove connection from database
  // - Send notification to other user
  
  res.json({
    message: 'Connection removed successfully'
  });
});

// Get pending connection requests
router.get('/:userId/requests', (req, res) => {
  const { userId } = req.params;
  const { limit = 20, page = 1 } = req.query;
  
  // Mock pending requests - in real app this would come from database
  const mockRequests = [
    {
      id: 1,
      fromUser: {
        id: 4,
        firstName: "Emma",
        lastName: "Davis",
        role: "UX Designer",
        company: "Figma",
        avatar: "/placeholder.svg"
      },
      message: "Hi! I'd love to connect and discuss design systems.",
      sentAt: "2024-01-15T10:30:00Z"
    }
  ];
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedRequests = mockRequests.slice(startIndex, endIndex);
  
  res.json({
    requests: paginatedRequests,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(mockRequests.length / Number(limit)),
      totalRequests: mockRequests.length,
      hasNext: endIndex < mockRequests.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get mutual connections
router.get('/:userId/mutual/:otherUserId', (req, res) => {
  const { userId, otherUserId } = req.params;
  
  // In real app, this would:
  // - Get both users' connections
  // - Find intersection
  // - Return mutual connections
  
  const mockMutualConnections = [
    {
      id: 5,
      firstName: "David",
      lastName: "Kim",
      role: "Data Scientist",
      company: "Netflix",
      avatar: "/placeholder.svg",
      mutualConnections: 15
    }
  ];
  
  res.json({
    mutualConnections: mockMutualConnections,
    totalMutual: mockMutualConnections.length
  });
});

// Search connections
router.get('/:userId/search', (req, res) => {
  const { userId } = req.params;
  const { query, limit = 20 } = req.query;
  
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Search query is required' });
  }
  
  // Mock search results - in real app this would search user's connections
  const searchLower = query.toLowerCase();
  const mockConnections = [
    {
      id: 2,
      firstName: "Sarah",
      lastName: "Chen",
      role: "Senior Software Engineer",
      company: "Google",
      avatar: "/placeholder.svg"
    }
  ];
  
  const searchResults = mockConnections.filter(conn => 
    conn.firstName.toLowerCase().includes(searchLower) ||
    conn.lastName.toLowerCase().includes(searchLower) ||
    conn.role.toLowerCase().includes(searchLower) ||
    conn.company.toLowerCase().includes(searchLower)
  );
  
  res.json({
    connections: searchResults.slice(0, Number(limit)),
    totalResults: searchResults.length
  });
});

// Get connection statistics
router.get('/:userId/stats', (req, res) => {
  const { userId } = req.params;
  
  // Mock statistics - in real app this would come from database
  res.json({
    totalConnections: 324,
    newConnectionsThisMonth: 12,
    pendingRequests: 3,
    mutualConnections: 156,
    connectionGrowth: "+8% this month"
  });
});

export default router;
