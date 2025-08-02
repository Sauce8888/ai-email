interface SearchResult {
  title: string;
  snippet: string;
  link: string;
  similarity: number;
  source: string;
}

interface SearchResponse {
  success: boolean;
  query?: string;
  results?: SearchResult[];
  totalResults?: number;
  cacheStats?: {
    totalEntries: number;
    lastUpdated: string;
  };
  error?: string;
}

async function testSearchAPI(): Promise<void> {
  const baseUrl = 'http://localhost:3000';
  
  console.log('Testing Search API...\n');
  
  // Test GET request
  console.log('1. Testing GET request:');
  try {
    const response = await fetch(`${baseUrl}/api/search?q=technology&topK=3`);
    const data: SearchResponse = await response.json();
    
    if (data.success) {
      console.log('✅ GET request successful');
      console.log(`Query: ${data.query}`);
      console.log(`Total results: ${data.totalResults}`);
      console.log(`Cache entries: ${data.cacheStats?.totalEntries}`);
      
      if (data.results && data.results.length > 0) {
        console.log('\nTop results:');
        data.results.forEach((result, index) => {
          console.log(`${index + 1}. ${result.title}`);
          console.log(`   Similarity: ${(result.similarity * 100).toFixed(2)}%`);
          console.log(`   Source: ${result.source}`);
          console.log(`   Link: ${result.link}`);
          console.log('');
        });
      } else {
        console.log('⚠️  No results found. Make sure you have cached embeddings first.');
      }
    } else {
      console.log('❌ GET request failed:', data.error);
    }
  } catch (error) {
    console.log('❌ GET request error:', error instanceof Error ? error.message : 'Unknown error');
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test POST request
  console.log('2. Testing POST request:');
  try {
    const response = await fetch(`${baseUrl}/api/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: 'politics',
        topK: 2
      }),
    });
    
    const data: SearchResponse = await response.json();
    
    if (data.success) {
      console.log('✅ POST request successful');
      console.log(`Query: ${data.query}`);
      console.log(`Total results: ${data.totalResults}`);
      
      if (data.results && data.results.length > 0) {
        console.log('\nTop results:');
        data.results.forEach((result, index) => {
          console.log(`${index + 1}. ${result.title}`);
          console.log(`   Similarity: ${(result.similarity * 100).toFixed(2)}%`);
          console.log(`   Source: ${result.source}`);
          console.log(`   Link: ${result.link}`);
          console.log('');
        });
      } else {
        console.log('⚠️  No results found. Make sure you have cached embeddings first.');
      }
    } else {
      console.log('❌ POST request failed:', data.error);
    }
  } catch (error) {
    console.log('❌ POST request error:', error instanceof Error ? error.message : 'Unknown error');
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test error handling
  console.log('3. Testing error handling:');
  try {
    const response = await fetch(`${baseUrl}/api/search`);
    const data: SearchResponse = await response.json();
    
    if (!data.success) {
      console.log('✅ Error handling working correctly');
      console.log(`Error: ${data.error}`);
    } else {
      console.log('❌ Expected error but got success');
    }
  } catch (error) {
    console.log('❌ Error handling test failed:', error instanceof Error ? error.message : 'Unknown error');
  }
}

// Run the test
testSearchAPI().catch(console.error); 