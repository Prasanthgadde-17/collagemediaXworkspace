import { Router } from 'express';
import { feedPosts } from '../data/mockData.js';

const router = Router();

// Get all feed posts
router.get('/', (req, res) => {
  const { limit = 20, page = 1, author, tags } = req.query;
  
  let filteredPosts = [...feedPosts];
  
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
router.get('/:id', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = feedPosts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  res.json({ post });
});

// Create new post
router.post('/', (req, res) => {
  const { author, role, content, tags = [] } = req.body;
  
  if (!author || !role || !content) {
    return res.status(400).json({ error: 'Author, role, and content are required' });
  }
  
  const newPost = {
    id: feedPosts.length + 1,
    author,
    role,
    time: 'Just now',
    content,
    likes: 0,
    comments: 0,
    shares: 0,
    liked: false,
    image: null,
    tags,
    createdAt: new Date().toISOString()
  };
  
  feedPosts.unshift(newPost);
  
  res.status(201).json({
    message: 'Post created successfully',
    post: newPost
  });
});

// Like/unlike post
router.post('/:id/like', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = feedPosts.find(p => p.id === postId);
  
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

// Add comment to post
router.post('/:id/comments', (req, res) => {
  const postId = parseInt(req.params.id);
  const { author, content } = req.body;
  
  if (!author || !content) {
    return res.status(400).json({ error: 'Author and content are required' });
  }
  
  const post = feedPosts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  post.comments += 1;
  
  res.json({
    message: 'Comment added successfully',
    post
  });
});

// Share post
router.post('/:id/share', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = feedPosts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  post.shares += 1;
  
  res.json({
    message: 'Post shared successfully',
    post
  });
});

export default router;
