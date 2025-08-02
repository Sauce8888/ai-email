"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ExternalLink, Copy, Check, Database, Zap, Search } from "lucide-react";
import { toast } from "sonner";
import { RSS_FEEDS, getDefaultRssUrl, getCategories, type RSSFeed } from "@/lib/rss-config";

interface ArticleWithEmbedding {
  id: number;
  title: string;
  snippet: string;
  link: string;
  pubDate: string;
  author: string;
  embedding: number[];
  source?: string;
}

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

interface ApiResponse {
  success: boolean;
  count: number;
  articles: ArticleWithEmbedding[];
  rssUrl?: string;
  totalSources?: number;
  error?: string;
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<ArticleWithEmbedding[]>([]);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [rssUrl, setRssUrl] = useState(getDefaultRssUrl());
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [cacheInfo, setCacheInfo] = useState<string>("");
  const [searchCacheInfo, setSearchCacheInfo] = useState<string>("");
  const [showAllArticles, setShowAllArticles] = useState(true);
  const [selectedSource, setSelectedSource] = useState<string>("All");

  const handleFetchArticles = async () => {
    setIsLoading(true);
    setCacheInfo("");
    try {
      let response;
      let data: ApiResponse;
      
      if (showAllArticles) {
        // Fetch all cached articles from all sources
        response = await fetch('/api/embeddings/all');
        data = await response.json();
        
        if (data.success) {
          setArticles(data.articles);
          setCacheInfo(`Loaded ${data.count} articles from ${data.totalSources} sources`);
          toast.success(`Successfully loaded ${data.count} articles from ${data.totalSources} sources`);
        } else {
          toast.error(data.error || "Failed to fetch all articles");
        }
      } else {
        // Fetch articles from specific RSS URL
        response = await fetch(`/api/embeddings?rssUrl=${encodeURIComponent(rssUrl)}`);
        data = await response.json();
        
        if (data.success) {
          setArticles(data.articles);
          const source = getSourceFromUrl(rssUrl);
          setCacheInfo(`Loaded from ${source} - check console for cache details`);
          toast.success(`Successfully fetched ${data.count} articles with embeddings`);
        } else {
          toast.error(data.error || "Failed to fetch articles");
        }
      }
    } catch (error) {
      console.error("Error fetching articles:", error);
      toast.error("Failed to fetch articles");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("Please enter a search query");
      return;
    }

    setIsSearching(true);
    setSearchResults([]);
    setSearchCacheInfo("");
    
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: searchQuery.trim(),
          topK: 5
        }),
      });
      
      const data: SearchResponse = await response.json();
      
      if (data.success) {
        setSearchResults(data.results || []);
        if (data.cacheStats) {
          setSearchCacheInfo(`Searched ${data.cacheStats.totalEntries} cached articles`);
        }
        toast.success(`Found ${data.totalResults} relevant articles`);
      } else {
        toast.error(data.error || "Search failed");
      }
    } catch (error) {
      console.error("Error searching articles:", error instanceof Error ? error.message : 'Unknown error');
      toast.error("Failed to search articles");
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopyEmbedding = async (embedding: number[], index: number) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(embedding));
      setCopiedIndex(index);
      toast.success("Embedding copied to clipboard");
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error("Failed to copy embedding:", error instanceof Error ? error.message : 'Unknown error');
      toast.error("Failed to copy embedding");
    }
  };

  const formatEmbedding = (embedding: number[]) => {
    const preview = embedding.slice(0, 5).join(", ");
    return `${preview}... (${embedding.length} dimensions)`;
  };

  const getSourceFromUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace(/\./g, '_');
    } catch {
      return 'unknown_source';
    }
  };

  const getUniqueSources = (): string[] => {
    const sources = articles.map(article => article.source).filter(Boolean) as string[];
    return [...new Set(sources)].sort();
  };

  const getFilteredArticles = (): ArticleWithEmbedding[] => {
    if (selectedSource === "All") {
      return articles;
    }
    return articles.filter(article => article.source === selectedSource);
  };

  useEffect(() => {
    // Auto-fetch all articles on page load
    handleFetchArticles();
  }, [showAllArticles]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Articles with Embeddings</h1>
        <p className="text-muted-foreground mb-6">
          View RSS articles with their AI-generated embedding vectors for semantic analysis
        </p>
        
        <div className="flex flex-col gap-4 mb-6">
          {/* Toggle between all articles and specific RSS feed */}
          <div className="flex items-center gap-4">
            <Button
              variant={showAllArticles ? "default" : "outline"}
              onClick={() => setShowAllArticles(true)}
              size="sm"
            >
              All Cached Articles
            </Button>
            <Button
              variant={!showAllArticles ? "default" : "outline"}
              onClick={() => setShowAllArticles(false)}
              size="sm"
            >
              Specific RSS Feed
            </Button>
          </div>

          {!showAllArticles && (
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  value={rssUrl}
                  onChange={(e) => setRssUrl(e.target.value)}
                  placeholder="Enter RSS URL"
                  className="w-full"
                />
              </div>
              <Button 
                onClick={handleFetchArticles} 
                disabled={isLoading}
                className="sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Fetching...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Fetch Articles
                  </>
                )}
              </Button>
            </div>
          )}

          {showAllArticles && (
            <Button 
              onClick={handleFetchArticles} 
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading All Articles...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Load All Cached Articles
                </>
              )}
            </Button>
          )}
        </div>

        {/* Source filter for all articles */}
        {showAllArticles && articles.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">Filter by Source:</p>
            <div className="flex flex-wrap gap-2">
              {["All", ...getUniqueSources()].map((source) => (
                <Button
                  key={source}
                  variant={selectedSource === source ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSource(source)}
                  className="text-xs"
                >
                  {source} ({source === "All" ? articles.length : articles.filter(a => a.source === source).length})
                </Button>
              ))}
            </div>
          </div>
        )}

        {!showAllArticles && (
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">Categories:</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {["All", ...getCategories()].map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="text-xs"
                >
                  {category}
                </Button>
              ))}
            </div>
            
            <p className="text-sm text-muted-foreground mb-2">Available RSS Feeds:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {RSS_FEEDS
                .filter(feed => selectedCategory === "All" || feed.category === selectedCategory)
                .map((feed, index) => (
                  <Button
                    key={index}
                    variant={rssUrl === feed.url ? "default" : "outline"}
                    size="sm"
                    onClick={() => setRssUrl(feed.url)}
                    className="text-xs h-auto p-2 flex flex-col items-start"
                  >
                    <span className="font-medium">{feed.name}</span>
                    <span className="text-xs opacity-75">{feed.category}</span>
                  </Button>
                ))}
            </div>
          </div>
        )}

        {cacheInfo && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
              <Database className="h-4 w-4" />
              <span>{cacheInfo}</span>
            </div>
          </div>
        )}
      </div>

      {/* Search Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Search Articles</h2>
        <p className="text-muted-foreground mb-6">
          Search through cached articles using natural language queries
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter your search query (e.g., 'artificial intelligence', 'climate change')"
              className="w-full"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
            />
          </div>
          <Button 
            onClick={handleSearch} 
            disabled={isSearching || !searchQuery.trim()}
            className="sm:w-auto"
          >
            {isSearching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Search
              </>
            )}
          </Button>
        </div>

        {searchCacheInfo && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
              <Database className="h-4 w-4" />
              <span>{searchCacheInfo}</span>
            </div>
          </div>
        )}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">
              Search Results ({searchResults.length})
            </h2>
            <Badge variant="secondary">
              Semantic Search
            </Badge>
          </div>

          <div className="grid gap-4">
            {searchResults.map((result, index) => (
              <Card key={index} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2 line-clamp-2">
                        {result.title}
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Source: {result.source}</span>
                        <span>•</span>
                        <span>Similarity: {(result.similarity * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(result.link, '_blank')}
                      className="ml-2"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {result.snippet}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {getFilteredArticles().length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              Cached Articles ({getFilteredArticles().length})
            </h2>
            <Badge variant="secondary">
              {articles[0]?.embedding?.length || 0} dimensions per embedding
            </Badge>
          </div>

          <div className="grid gap-6">
            {getFilteredArticles().map((article, index) => (
              <Card key={article.id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2 line-clamp-2">
                        {article.title}
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>By {article.author}</span>
                        <span>•</span>
                        <span>{new Date(article.pubDate).toLocaleDateString()}</span>
                        {article.source && (
                          <>
                            <span>•</span>
                            <span>Source: {article.source}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(article.link, '_blank')}
                      className="ml-2"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Snippet:</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {article.snippet}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Embedding Vector:</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyEmbedding(article.embedding, index)}
                        className="h-8"
                      >
                        {copiedIndex === index ? (
                          <>
                            <Check className="mr-1 h-3 w-3" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="mr-1 h-3 w-3" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="bg-muted p-3 rounded-md">
                      <code className="text-xs break-all">
                        {formatEmbedding(article.embedding)}
                      </code>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline">ID: {article.id}</Badge>
                    <Badge variant="outline">
                      {article.embedding.length} dimensions
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!isLoading && getFilteredArticles().length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">
              {showAllArticles 
                ? "No articles found. Try running a bulk fetch first to populate the cache."
                : "No articles found. Try fetching articles from an RSS feed."
              }
            </p>
            <Button onClick={handleFetchArticles}>
              Fetch Articles
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 