import dotenv from 'dotenv';
import { fetchArticlesFromRSS } from '../src/lib/rss-fetcher';
import { getArticleEmbeddings, displayArticlesWithEmbeddings, getArticlesWithEmbeddingsAsJSON } from '../src/lib/embeddings';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

/**
 * Main function to test the embedding functionality
 */
const main = async (): Promise<void> => {
  try {
    console.log('=== RSS Article Embedding Test ===\n');

    // Step 1: Fetch articles from RSS feed
    console.log('Step 1: Fetching articles from RSS feed...');
    const articles = await fetchArticlesFromRSS();
    console.log(`Successfully fetched ${articles.length} articles\n`);

    // Step 2: Get embeddings for all articles
    console.log('Step 2: Getting embeddings for articles...');
    const articlesWithEmbeddings = await getArticleEmbeddings(articles);
    console.log(`Successfully generated embeddings for ${articlesWithEmbeddings.length} articles\n`);

    // Step 3: Display articles with embeddings
    console.log('Step 3: Displaying articles with embeddings...');
    displayArticlesWithEmbeddings(articlesWithEmbeddings);

    // Step 4: Save to JSON file (optional)
    console.log('Step 4: Saving articles with embeddings to JSON...');
    const jsonOutput = getArticlesWithEmbeddingsAsJSON(articlesWithEmbeddings);
    
    // You can save this to a file if needed
    // const fs = require('fs');
    // fs.writeFileSync('articles-with-embeddings.json', jsonOutput);
    
    console.log('JSON output (first 500 characters):');
    console.log(jsonOutput.substring(0, 500) + '...\n');

    console.log('=== Test completed successfully! ===');

  } catch (error) {
    console.error('Test failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
};

// Run the main function
main(); 