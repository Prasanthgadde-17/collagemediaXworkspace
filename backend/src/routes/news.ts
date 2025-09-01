import { Router } from 'express';
import { techNews } from '../data/mockData.js';

const router = Router();

// Get all tech news
router.get('/', (req, res) => {
  const { category, source, limit = 20, page = 1 } = req.query;
  
  let filteredNews = [...techNews];
  
  // Filter by category
  if (category && typeof category === 'string') {
    filteredNews = filteredNews.filter(news => 
      news.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  // Filter by source
  if (source && typeof source === 'string') {
    filteredNews = filteredNews.filter(news => 
      news.source.toLowerCase().includes(source.toLowerCase())
    );
  }
  
  // Pagination
  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedNews = filteredNews.slice(startIndex, endIndex);
  
  res.json({
    news: paginatedNews,
    pagination: {
      currentPage: Number(page),
      totalPages: Math.ceil(filteredNews.length / Number(limit)),
      totalNews: filteredNews.length,
      hasNext: endIndex < filteredNews.length,
      hasPrev: Number(page) > 1
    }
  });
});

// Get news by ID
router.get('/:id', (req, res) => {
  const newsId = parseInt(req.params.id);
  const news = techNews.find(n => n.id === newsId);
  
  if (!news) {
    return res.status(404).json({ error: 'News article not found' });
  }
  
  res.json({ news });
});

// Get news categories
router.get('/categories/list', (req, res) => {
  const categories = [...new Set(techNews.map(news => news.category))];
  
  res.json({ categories });
});

// Get news sources
router.get('/sources/list', (req, res) => {
  const sources = [...new Set(techNews.map(news => news.source))];
  
  res.json({ sources });
});

// Get trending news
router.get('/trending', (req, res) => {
  // In real app, this would be based on views, shares, etc.
  const trendingNews = techNews.slice(0, 5);
  
  res.json({ trendingNews });
});

// Search news
router.get('/search', (req, res) => {
  const { query, limit = 20 } = req.query;
  
  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Search query is required' });
  }
  
  const searchLower = query.toLowerCase();
  const searchResults = techNews.filter(news => 
    news.title.toLowerCase().includes(searchLower) ||
    news.source.toLowerCase().includes(searchLower) ||
    news.category.toLowerCase().includes(searchLower)
  );
  
  res.json({
    news: searchResults.slice(0, Number(limit)),
    totalResults: searchResults.length
  });
});

export default router;
