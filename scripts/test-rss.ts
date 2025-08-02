const { fetchArticlesFromRSS, displayArticles, getArticlesAsJSON } = require('../src/lib/rss-fetcher');
type Article = {
  id: number;
  title: string;
  snippet: string;
  link: string;
  pubDate: string;
  author: string;
};

/**
 * Test script to demonstrate RSS feed fetching
 */
const testRSSFetcher = async (): Promise<void> => {
  try {
    console.log('🚀 Testing RSS Feed Fetcher...\n');
    
    // Fetch articles from the New York Times RSS feed
    const articles: Article[] = await fetchArticlesFromRSS();
    
    // Display articles in console
    displayArticles(articles);
    
    // Show first article as JSON example
    console.log('📄 First Article as JSON:');
    console.log(getArticlesAsJSON([articles[0]]));
    
    // Show summary statistics
    console.log('\n📊 Summary:');
    console.log(`Total articles fetched: ${articles.length}`);
    console.log(`Articles with titles: ${articles.filter((a: Article) => a.title !== 'No title available').length}`);
    console.log(`Articles with snippets: ${articles.filter((a: Article) => a.snippet !== 'No snippet available').length}`);
    console.log(`Articles with links: ${articles.filter((a: Article) => a.link !== 'No link available').length}`);
    
    // Example of how to use the articles data
    console.log('\n🔗 Example article processing:');
    const firstArticle = articles[0];
    if (firstArticle) {
      console.log(`Title: ${firstArticle.title}`);
      console.log(`Snippet preview: ${firstArticle.snippet.substring(0, 100)}...`);
      console.log(`Direct link: ${firstArticle.link}`);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
};

// Run the test
testRSSFetcher(); 