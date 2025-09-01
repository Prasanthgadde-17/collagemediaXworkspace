import { Router } from 'express';
import { communityPosts, trendingTopics, popularGroups } from '../data/mockData.js';

const router = Router();

// Get all community posts
router.get('/posts', (req, res) => {
  const { limit = 20, page = 1, author, tags } = req.query;
  
  let filteredPosts = [...communityPosts];
  
  // Filter by author
  if (author && typeof author === 'string') {
    filteredPosts = filteredPosts.filter(post => 
      post.author.toLowerCase().includes(author.toLowerCase())
    );
  }
  
  // Filter by tags
  if (tags && typeof tags === 'string') {
    const tagArray = tags.split(',').map(tag => tag.trim().toLowerCase());
    filteredPosts = filteredPosts.filter(post => 
      post.tags.some(tag => tagArray.includes(tag.toLowerCase()))
    );
  }
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);
  
  res.json({
    posts: paginatedPosts,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(filteredPosts.length / Number(limit)),
      totalPosts: filteredPosts.length,
      hasNext: endIndex < filteredPosts.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get post by ID
router.get('/posts/:id', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = communityPosts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  res.json({ post });
});

// Create new community post
router.post('/posts', (req, res) => {
  const { author, role, content, tags = [], image = null } = req.body;
  
  if (!author || !role || !content) {
    return res.status(400).json({ error: 'Author, role, and content are required' });
  }
  
  const newPost = {
    id: communityPosts.length + 1,
    author,
    role,
    time: 'Just now',
    content,
    likes: 0,
    comments: 0,
    shares: 0,
    liked: false,
    image,
    tags,
    createdAt: new Date().toISOString()
  };
  
  communityPosts.unshift(newPost);
  
  res.status(201).json({
    message: 'Post created successfully',
    post: newPost
  });
});

// Like/unlike community post
router.post('/posts/:id/like', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = communityPosts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  
  res.json({
    message: post.liked ? 'Post liked' : 'Post unliked',
    post
  });
});

// Add comment to community post
router.post('/posts/:id/comments', (req, res) => {
  const postId = parseInt(req.params.id);
  const { author, content } = req.body;
  
  if (!author || !content) {
    return res.status(400).json({ error: 'Author and content are required' });
  }
  
  const post = communityPosts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  post.comments += 1;
  
  res.json({
    message: 'Comment added successfully',
    post
  });
});

// Share community post
router.post('/posts/:id/share', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = communityPosts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  post.shares += 1;
  
  res.json({
    message: 'Post shared successfully',
    post
  });
});

// Get trending topics
router.get('/trending', (req, res) => {
  res.json({ trendingTopics });
});

// Get popular groups
router.get('/groups', (req, res) => {
  const { category, limit = 20 } = req.query;
  
  let filteredGroups = [...popularGroups];
  
  // Filter by category
  if (category && typeof category === 'string') {
    filteredGroups = filteredGroups.filter(group => 
      group.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  res.json({
    groups: filteredGroups.slice(0, Number(limit)),
    totalGroups: filteredGroups.length
  });
});

// Get group by name
router.get('/groups/:name', (req, res) => {
  const groupName = req.params.name;
  const group = popularGroups.find(g => g.name === groupName);
  
  if (!group) {
    return res.status(404).json({ error: 'Group not found' });
  }
  
  res.json({ group });
});

// Join/leave group
router.post('/groups/:name/membership', (req, res) => {
  const groupName = req.params.name;
  const { action, userId } = req.body;
  
  if (!action || !userId) {
    return res.status(400).json({ error: 'Action and userId are required' });
  }
  
  const group = popularGroups.find(g => g.name === groupName);
  
  if (!group) {
    return res.status(404).json({ error: 'Group not found' });
  }
  
  // In real app, this would update group membership
  if (action === 'join') {
    res.json({ message: 'Successfully joined group', group });
  } else if (action === 'leave') {
    res.json({ message: 'Successfully left group', group });
  } else {
    res.status(400).json({ error: 'Invalid action. Use "join" or "leave"' });
  }
});

// Search community posts
router.get('/search', (req, res) => {
  const { query, limit = 20 } = req.query;
  
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Search query is required' });
  }
  
  const searchLower = query.toLowerCase();
  const searchResults = communityPosts.filter(post => 
    post.author.toLowerCase().includes(searchLower) ||
    post.content.toLowerCase().includes(searchLower) ||
    post.tags.some(tag => tag.toLowerCase().includes(searchLower))
  );
  
  res.json({
    posts: searchResults.slice(0, Number(limit)),
    totalResults: searchResults.length
  });
});

// Get community statistics
router.get('/stats', (req, res) => {
  const totalPosts = communityPosts.length;
  const totalLikes = communityPosts.reduce((sum, post) => sum + post.likes, 0);
  const totalComments = communityPosts.reduce((sum, post) => sum + post.comments, 0);
  const totalShares = communityPosts.reduce((sum, post) => sum + post.shares, 0);
  
  res.json({
    totalPosts,
    totalLikes,
    totalComments,
    totalShares,
    totalGroups: popularGroups.length
  });
});

export default router;
