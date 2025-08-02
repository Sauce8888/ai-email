import Parser from 'rss-parser';
import axios from 'axios';

// Define TypeScript interfaces for better type safety
interface Article {
  id: number;
  title: string;
  snippet: string;
  link: string;
  pubDate: string;
  author: string;
}

interface RSSFeed {
  title: string;
  items: Array<{
    title?: string;
    contentSnippet?: string;
    content?: string;
    description?: string;
    link?: string;
    pubDate?: string;
    creator?: string;
    author?: string;
  }>;
}

// Create a new RSS parser instance
const parser = new Parser();

/**
 * Fetches and parses articles from an RSS feed
 * @param rssUrl - The RSS feed URL to fetch
 * @returns Promise<Array<Article>> Array of articles with title, snippet, and link
 */
const fetchArticlesFromRSS = async (rssUrl: string = 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'): Promise<Article[]> => {
  try {
    console.log(`Fetching RSS feed from: ${rssUrl}`);
    
    // Fetch the RSS feed content
    const response = await axios.get(rssUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; RSS-Fetcher/1.0)'
      },
      timeout: 10000 // 10 second timeout
    });
    
    // Parse the RSS content
    const feed = await parser.parseString(response.data) as RSSFeed;
    
    console.log(`Successfully parsed RSS feed: ${feed.title}`);
    console.log(`Found ${feed.items.length} articles`);
    
    // Extract and format the articles
    const articles: Article[] = feed.items.map((item, index) => {
      return {
        id: index + 1,
        title: item.title || 'No title available',
        snippet: item.contentSnippet || item.content || item.description || 'No snippet available',
        link: item.link || 'No link available',
        pubDate: item.pubDate || 'No date available',
        author: item.creator || item.author || 'Unknown author'
      };
    });
    
    return articles;
    
  } catch (error) {
    console.error('Error fetching RSS feed:', error instanceof Error ? error.message : 'Unknown error');
    
    if (axios.isAxiosError(error) && error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response headers:', error.response.headers);
    }
    
    throw new Error(`Failed to fetch RSS feed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

/**
 * Display articles in a formatted way
 * @param articles - Array of articles to display
 */
const displayArticles = (articles: Article[]): void => {
  console.log('\n=== New York Times Articles ===\n');
  
  articles.forEach((article, index) => {
    console.log(`${index + 1}. ${article.title}`);
    console.log(`   Snippet: ${article.snippet.substring(0, 150)}${article.snippet.length > 150 ? '...' : ''}`);
    console.log(`   Link: ${article.link}`);
    console.log(`   Published: ${article.pubDate}`);
    console.log(`   Author: ${article.author}`);
    console.log(''); // Empty line for readability
  });
};

/**
 * Get articles as JSON string
 * @param articles - Array of articles to convert
 * @returns Formatted JSON string
 */
const getArticlesAsJSON = (articles: Article[]): string => {
  return JSON.stringify(articles, null, 2);
};

/**
 * Main function to run the RSS fetcher
 */
const main = async (): Promise<Article[]> => {
  try {
    const articles = await fetchArticlesFromRSS();
    displayArticles(articles);
    
    // Return the articles for potential use in other parts of the application
    return articles;
    
  } catch (error) {
    console.error('Failed to fetch articles:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
};

// Export functions for use in other modules
export {
  fetchArticlesFromRSS,
  displayArticles,
  getArticlesAsJSON,
  main,
  type Article,
  type RSSFeed
};

// Support CommonJS exports
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    fetchArticlesFromRSS,
    displayArticles,
    getArticlesAsJSON,
    main,
  };
}

// Run the main function if this file is executed directly
if (require.main === module) {
  main();
} 