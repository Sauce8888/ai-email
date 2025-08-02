const Parser = require('rss-parser');
const axios = require('axios');

// Create a new RSS parser instance
const parser = new Parser();

/**
 * Fetches and parses articles from the New York Times RSS feed
 * @param {string} rssUrl - The RSS feed URL to fetch
 * @returns {Promise<Array>} Array of articles with title, snippet, and link
 */
const fetchArticlesFromRSS = async (rssUrl = 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml') => {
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
    const feed = await parser.parseString(response.data);
    
    console.log(`Successfully parsed RSS feed: ${feed.title}`);
    console.log(`Found ${feed.items.length} articles`);
    
    // Extract and format the articles
    const articles = feed.items.map((item, index) => {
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
    console.error('Error fetching RSS feed:', error.message);
    
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response headers:', error.response.headers);
    }
    
    throw new Error(`Failed to fetch RSS feed: ${error.message}`);
  }
};

/**
 * Display articles in a formatted way
 * @param {Array} articles - Array of articles to display
 */
const displayArticles = (articles) => {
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
 * @param {Array} articles - Array of articles to convert
 * @returns {string} Formatted JSON string
 */
const getArticlesAsJSON = (articles) => {
  return JSON.stringify(articles, null, 2);
};

/**
 * Main function to run the RSS fetcher
 */
const main = async () => {
  try {
    const articles = await fetchArticlesFromRSS();
    displayArticles(articles);
    
    // Return the articles for potential use in other parts of the application
    return articles;
    
  } catch (error) {
    console.error('Failed to fetch articles:', error.message);
    process.exit(1);
  }
};

// Export functions for use in other modules
module.exports = {
  fetchArticlesFromRSS,
  displayArticles,
  getArticlesAsJSON,
  main
};

// Run the main function if this file is executed directly
if (require.main === module) {
  main();
} 