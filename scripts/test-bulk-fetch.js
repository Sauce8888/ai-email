const fetch = require('node-fetch');

async function testBulkFetch() {
  console.log('🚀 Testing Bulk RSS Fetch...\n');

  try {
    // First, get info about available feeds
    console.log('📋 Getting feed information...');
    const infoResponse = await fetch('http://localhost:3000/api/embeddings/bulk');
    const infoData = await infoResponse.json();
    
    if (infoData.success) {
      console.log(`✅ Found ${infoData.totalFeeds} total feeds`);
      console.log(`📂 Categories: ${infoData.categories.join(', ')}`);
      console.log(`🎯 Feeds to process: ${infoData.feedsToProcess}`);
    }

    // Test bulk fetch with a small subset first
    console.log('\n🔄 Starting bulk fetch (testing with first 3 feeds)...');
    
    const bulkResponse = await fetch('http://localhost:3000/api/embeddings/bulk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        maxFeeds: 3, // Start with just 3 feeds for testing
        includeEmbeddings: true,
        categories: [] // All categories
      }),
    });

    const bulkData = await bulkResponse.json();

    if (bulkData.success) {
      console.log('\n✅ Bulk fetch completed successfully!');
      console.log(`📊 Summary:`);
      console.log(`   • Total feeds processed: ${bulkData.totalFeeds}`);
      console.log(`   • Total articles fetched: ${bulkData.totalArticles}`);
      console.log(`   • Successful feeds: ${bulkData.summary.successfulFeeds}`);
      console.log(`   • Failed feeds: ${bulkData.summary.failedFeeds}`);
      console.log(`   • Articles with embeddings: ${bulkData.summary.totalArticlesWithEmbeddings}`);

      console.log('\n📋 Detailed Results:');
      bulkData.results.forEach((result, index) => {
        const status = result.success ? '✅' : '❌';
        const error = result.error ? ` (${result.error})` : '';
        console.log(`   ${index + 1}. ${status} ${result.feed.name} - ${result.count} articles${error}`);
      });

    } else {
      console.error('❌ Bulk fetch failed:', bulkData.error);
    }

  } catch (error) {
    console.error('❌ Error during bulk fetch test:', error.message);
  }
}

// Run the test
testBulkFetch(); 