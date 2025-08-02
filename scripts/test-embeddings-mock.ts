import { fetchArticlesFromRSS } from '../src/lib/rss-fetcher';

// Mock embedding function for testing without API key
const mockGetEmbeddings = async (articles: any[]) => {
  console.log(`Mock: Getting embeddings for ${articles.length} articles...`);
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return mock embeddings (1536 dimensions like text-embedding-ada-002)
  return articles.map((article, index) => ({
    ...article,
    embedding: Array.from({ length: 1536 }, () => Math.random() * 2 - 1) // Random values between -1 and 1
  }));
};

const displayArticlesWithEmbeddings = (articlesWithEmbeddings: any[]) => {
  console.log('\n=== Articles with Mock Embeddings ===\n');
  
  articlesWithEmbeddings.forEach((article, index) => {
    console.log(`${index + 1}. ${article.title}`);
    console.log(`   Snippet: ${article.snippet.substring(0, 150)}${article.snippet.length > 150 ? '...' : ''}`);
    console.log(`   Link: ${article.link}`);
    console.log(`   Published: ${article.pubDate}`);
    console.log(`   Author: ${article.author}`);
    console.log(`   Mock Embedding (first 5 dimensions): [${article.embedding.slice(0, 5).map((x: number) => x.toFixed(3)).join(', ')}...]`);
    console.log(`   Embedding dimensions: ${article.embedding.length}`);
    console.log(''); // Empty line for readability
  });
};

/**
 * Main function to test the embedding functionality (mock version)
 */
const main = async (): Promise<void> => {
  try {
    console.log('=== RSS Article Embedding Test (Mock Version) ===\n');

    // Step 1: Fetch articles from RSS feed
    console.log('Step 1: Fetching articles from RSS feed...');
    const articles = await fetchArticlesFromRSS();
    console.log(`Successfully fetched ${articles.length} articles\n`);

    // Step 2: Get mock embeddings for all articles
    console.log('Step 2: Getting mock embeddings for articles...');
    const articlesWithEmbeddings = await mockGetEmbeddings(articles);
    console.log(`Successfully generated mock embeddings for ${articlesWithEmbeddings.length} articles\n`);

    // Step 3: Display articles with embeddings
    console.log('Step 3: Displaying articles with mock embeddings...');
    displayArticlesWithEmbeddings(articlesWithEmbeddings);

    // Step 4: Show JSON structure
    console.log('Step 4: JSON structure example...');
    const sampleArticle = articlesWithEmbeddings[0];
    console.log('Sample article with embedding:');
    console.log(JSON.stringify({
      id: sampleArticle.id,
      title: sampleArticle.title,
      snippet: sampleArticle.snippet.substring(0, 100) + '...',
      link: sampleArticle.link,
      pubDate: sampleArticle.pubDate,
      author: sampleArticle.author,
      embedding: sampleArticle.embedding.slice(0, 10) // Show first 10 dimensions
    }, null, 2));

    console.log('\n=== Mock Test completed successfully! ===');
    console.log('\nTo test with real embeddings, set your OPENAI_API_KEY and run: npm run embeddings');

  } catch (error) {
    console.error('Test failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
};

// Run the main function
main(); 