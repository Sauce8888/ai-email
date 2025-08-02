const { fetchArticlesFromRSS, displayArticles, getArticlesAsJSON } = require('../src/lib/rss-fetcher');

/**
 * Test script to demonstrate RSS feed fetching
 */
const testRSSFetcher = async () => {
  try {
    console.log('🚀 Testing RSS Feed Fetcher...\n');
    
    // Fetch articles from the New York Times RSS feed
    const articles = await fetchArticlesFromRSS();
    
    // Display articles in console
    displayArticles(articles);
    
    // Show first article as JSON example
    console.log('📄 First Article as JSON:');
    console.log(getArticlesAsJSON([articles[0]]));
    
    // Show summary statistics
    console.log('\n📊 Summary:');
    console.log(`Total articles fetched: ${articles.length}`);
    console.log(`Articles with titles: ${articles.filter(a => a.title !== 'No title available').length}`);
    console.log(`Articles with snippets: ${articles.filter(a => a.snippet !== 'No snippet available').length}`);
    console.log(`Articles with links: ${articles.filter(a => a.link !== 'No link available').length}`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
};

// Run the test
testRSSFetcher(); 