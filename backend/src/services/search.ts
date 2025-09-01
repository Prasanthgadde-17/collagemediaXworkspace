import { users, feedPosts, jobListings, techNews, communityPosts } from '../data/mockData';

export interface SearchFilters {
  query?: string;
  category?: string;
  location?: string;
  skills?: string[];
  experience?: 'entry' | 'mid' | 'senior' | 'lead';
  company?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
  author?: string;
  isRemote?: boolean;
  salaryRange?: {
    min: number;
    max: number;
  };
}

export interface SearchResult {
  type: 'user' | 'job' | 'post' | 'news' | 'community';
  id: number;
  title: string;
  description: string;
  relevance: number;
  data: any;
  highlights: string[];
}

export class SearchService {
  
  // Full-text search across all content types
  public async searchAll(query: string, filters: SearchFilters = {}): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    
    // Search users
    const userResults = this.searchUsers(query, filters);
    results.push(...userResults);
    
    // Search jobs
    const jobResults = this.searchJobs(query, filters);
    results.push(...jobResults);
    
    // Search posts
    const postResults = this.searchPosts(query, filters);
    results.push(...postResults);
    
    // Search news
    const newsResults = this.searchNews(query, filters);
    results.push(...newsResults);
    
    // Search community posts
    const communityResults = this.searchCommunity(query, filters);
    results.push(...communityResults);
    
    // Sort by relevance
    return results.sort((a, b) => b.relevance - a.relevance);
  }

  private searchUsers(query: string, filters: SearchFilters): SearchResult[] {
    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase();
    
    users.forEach(user => {
      let relevance = 0;
      const highlights: string[] = [];
      
      // Check name match
      if (user.firstName.toLowerCase().includes(queryLower) || 
          user.lastName.toLowerCase().includes(queryLower)) {
        relevance += 10;
        highlights.push(`${user.firstName} ${user.lastName}`);
      }
      
      // Check skills match
      if (user.skills) {
        const skillMatches = user.skills.filter(skill => 
          skill.toLowerCase().includes(queryLower)
        );
        if (skillMatches.length > 0) {
          relevance += skillMatches.length * 3;
          highlights.push(...skillMatches);
        }
      }
      
      // Check company match
      if (user.company && user.company.toLowerCase().includes(queryLower)) {
        relevance += 5;
        highlights.push(user.company);
      }
      
      // Check location match
      if (user.location && user.location.toLowerCase().includes(queryLower)) {
        relevance += 3;
        highlights.push(user.location);
      }
      
      // Apply filters
      if (filters.location && user.location && 
          !user.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return;
      }
      
      if (filters.skills && filters.skills.length > 0) {
        const hasRequiredSkills = filters.skills.some(skill => 
          user.skills && user.skills.includes(skill)
        );
        if (!hasRequiredSkills) return;
      }
      
      if (relevance > 0) {
        results.push({
          type: 'user',
          id: user.id,
          title: `${user.firstName} ${user.lastName}`,
          description: `${user.jobTitle || 'Professional'} at ${user.company || 'Company'}`,
          relevance,
          data: user,
          highlights
        });
      }
    });
    
    return results;
  }

  private searchJobs(query: string, filters: SearchFilters): SearchResult[] {
    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase();
    
    jobListings.forEach(job => {
      let relevance = 0;
      const highlights: string[] = [];
      
      // Check title match
      if (job.title.toLowerCase().includes(queryLower)) {
        relevance += 10;
        highlights.push(job.title);
      }
      
      // Check company match
      if (job.company.toLowerCase().includes(queryLower)) {
        relevance += 8;
        highlights.push(job.company);
      }
      
      // Check description match
      if (job.description.toLowerCase().includes(queryLower)) {
        relevance += 5;
        highlights.push(job.description.substring(0, 100) + '...');
      }
      
      // Check skills match
      if (job.requiredSkills) {
        const skillMatches = job.requiredSkills.filter(skill => 
          skill.toLowerCase().includes(queryLower)
        );
        if (skillMatches.length > 0) {
          relevance += skillMatches.length * 3;
          highlights.push(...skillMatches);
        }
      }
      
      // Check location match
      if (job.location && job.location.toLowerCase().includes(queryLower)) {
        relevance += 3;
        highlights.push(job.location);
      }
      
      // Apply filters
      if (filters.location && job.location && 
          !job.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return;
      }
      
      if (filters.experience && job.experienceLevel !== filters.experience) {
        return;
      }
      
      if (filters.isRemote !== undefined && job.isRemote !== filters.isRemote) {
        return;
      }
      
      if (filters.salaryRange && job.salaryRange) {
        if (job.salaryRange.min < filters.salaryRange.min || 
            job.salaryRange.max > filters.salaryRange.max) {
          return;
        }
      }
      
      if (relevance > 0) {
        results.push({
          type: 'job',
          id: job.id,
          title: job.title,
          description: `${job.company} • ${job.location} • ${job.type}`,
          relevance,
          data: job,
          highlights
        });
      }
    });
    
    return results;
  }

  private searchPosts(query: string, filters: SearchFilters): SearchResult[] {
    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase();
    
    feedPosts.forEach(post => {
      let relevance = 0;
      const highlights: string[] = [];
      
      // Check content match
      if (post.content.toLowerCase().includes(queryLower)) {
        relevance += 8;
        highlights.push(post.content.substring(0, 100) + '...');
      }
      
      // Check author match
      if (post.author.toLowerCase().includes(queryLower)) {
        relevance += 5;
        highlights.push(post.author);
      }
      
      // Check tags match
      if (post.tags) {
        const tagMatches = post.tags.filter(tag => 
          tag.toLowerCase().includes(queryLower)
        );
        if (tagMatches.length > 0) {
          relevance += tagMatches.length * 2;
          highlights.push(...tagMatches);
        }
      }
      
      // Apply filters
      if (filters.author && !post.author.toLowerCase().includes(filters.author.toLowerCase())) {
        return;
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const hasRequiredTags = filters.tags.some(tag => 
          post.tags && post.tags.includes(tag)
        );
        if (!hasRequiredTags) return;
      }
      
      if (relevance > 0) {
        results.push({
          type: 'post',
          id: post.id,
          title: `Post by ${post.author}`,
          description: post.content.substring(0, 150) + '...',
          relevance,
          data: post,
          highlights
        });
      }
    });
    
    return results;
  }

  private searchNews(query: string, filters: SearchFilters): SearchResult[] {
    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase();
    
    techNews.forEach(news => {
      let relevance = 0;
      const highlights: string[] = [];
      
      // Check title match
      if (news.title.toLowerCase().includes(queryLower)) {
        relevance += 10;
        highlights.push(news.title);
      }
      
      // Check content match
      if (news.content.toLowerCase().includes(queryLower)) {
        relevance += 6;
        highlights.push(news.content.substring(0, 100) + '...');
      }
      
      // Check category match
      if (news.category.toLowerCase().includes(queryLower)) {
        relevance += 4;
        highlights.push(news.category);
      }
      
      // Check source match
      if (news.source.toLowerCase().includes(queryLower)) {
        relevance += 3;
        highlights.push(news.source);
      }
      
      // Apply filters
      if (filters.category && !news.category.toLowerCase().includes(filters.category.toLowerCase())) {
        return;
      }
      
      if (filters.dateRange) {
        const newsDate = new Date(news.publishedAt);
        if (newsDate < filters.dateRange.start || newsDate > filters.dateRange.end) {
          return;
        }
      }
      
      if (relevance > 0) {
        results.push({
          type: 'news',
          id: news.id,
          title: news.title,
          description: `${news.category} • ${news.source} • ${news.publishedAt}`,
          relevance,
          data: news,
          highlights
        });
      }
    });
    
    return results;
  }

  private searchCommunity(query: string, filters: SearchFilters): SearchResult[] {
    const results: SearchResult[] = [];
    const queryLower = query.toLowerCase();
    
    communityPosts.forEach(post => {
      let relevance = 0;
      const highlights: string[] = [];
      
      // Check title match
      if (post.title.toLowerCase().includes(queryLower)) {
        relevance += 10;
        highlights.push(post.title);
      }
      
      // Check content match
      if (post.content.toLowerCase().includes(queryLower)) {
        relevance += 6;
        highlights.push(post.content.substring(0, 100) + '...');
      }
      
      // Check group match
      if (post.group.toLowerCase().includes(queryLower)) {
        relevance += 5;
        highlights.push(post.group);
      }
      
      // Check author match
      if (post.author.toLowerCase().includes(queryLower)) {
        relevance += 4;
        highlights.push(post.author);
      }
      
      // Check tags match
      if (post.tags) {
        const tagMatches = post.tags.filter(tag => 
          tag.toLowerCase().includes(queryLower)
        );
        if (tagMatches.length > 0) {
          relevance += tagMatches.length * 2;
          highlights.push(...tagMatches);
        }
      }
      
      // Apply filters
      if (filters.author && !post.author.toLowerCase().includes(filters.author.toLowerCase())) {
        return;
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const hasRequiredTags = filters.tags.some(tag => 
          post.tags && post.tags.includes(tag)
        );
        if (!hasRequiredTags) return;
      }
      
      if (relevance > 0) {
        results.push({
          type: 'community',
          id: post.id,
          title: post.title,
          description: `${post.group} • ${post.author} • ${post.createdAt}`,
          relevance,
          data: post,
          highlights
        });
      }
    });
    
    return results;
  }

  // Get search suggestions based on query
  public getSearchSuggestions(query: string): string[] {
    const suggestions: string[] = [];
    const queryLower = query.toLowerCase();
    
    if (queryLower.length < 2) return suggestions;
    
    // Add user names
    users.forEach(user => {
      const fullName = `${user.firstName} ${user.lastName}`;
      if (fullName.toLowerCase().includes(queryLower)) {
        suggestions.push(fullName);
      }
    });
    
    // Add job titles
    jobListings.forEach(job => {
      if (job.title.toLowerCase().includes(queryLower)) {
        suggestions.push(job.title);
      }
    });
    
    // Add companies
    jobListings.forEach(job => {
      if (job.company.toLowerCase().includes(queryLower)) {
        suggestions.push(job.company);
      }
    });
    
    // Add skills
    users.forEach(user => {
      if (user.skills) {
        user.skills.forEach(skill => {
          if (skill.toLowerCase().includes(queryLower)) {
            suggestions.push(skill);
          }
        });
      }
    });
    
    // Add locations
    users.forEach(user => {
      if (user.location && user.location.toLowerCase().includes(queryLower)) {
        suggestions.push(user.location);
      }
    });
    
    // Remove duplicates and limit results
    return [...new Set(suggestions)].slice(0, 10);
  }

  // Get trending search terms
  public getTrendingSearches(): string[] {
    // In production, this would analyze search logs
    return [
      'React Developer',
      'Full Stack Engineer',
      'Python Developer',
      'Data Scientist',
      'DevOps Engineer',
      'Product Manager',
      'UI/UX Designer',
      'Machine Learning',
      'Cloud Computing',
      'Cybersecurity'
    ];
  }
}
