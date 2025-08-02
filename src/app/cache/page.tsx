"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Trash2, RefreshCw, Database, FileText } from "lucide-react";
import { toast } from "sonner";

interface CacheStats {
  totalEntries: number;
  lastUpdated: string;
  cacheSize: number;
}

interface CacheResponse {
  success: boolean;
  stats: CacheStats;
  error?: string;
}

const defaultRssUrls = [
  "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml",
  "https://feeds.bbci.co.uk/news/rss.xml",
  "https://rss.cnn.com/rss/edition.rss",
  "https://feeds.reuters.com/reuters/topNews",
];

export default function CachePage() {
  const [cacheStats, setCacheStats] = useState<Record<string, CacheStats>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [rssUrl, setRssUrl] = useState(defaultRssUrls[0]);

  const handleGetCacheStats = async (url?: string) => {
    setIsLoading(true);
    try {
      const targetUrl = url || rssUrl;
      const response = await fetch(`/api/cache/stats?rssUrl=${encodeURIComponent(targetUrl)}`);
      const data: CacheResponse = await response.json();
      
      if (data.success) {
        const source = getSourceFromUrl(targetUrl);
        setCacheStats(prev => ({
          ...prev,
          [source]: data.stats,
        }));
        toast.success(`Cache stats loaded for ${source}`);
      } else {
        toast.error(data.error || "Failed to get cache stats");
      }
    } catch (error) {
      console.error("Error getting cache stats:", error);
      toast.error("Failed to get cache stats");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCache = async (url?: string) => {
    try {
      const targetUrl = url || rssUrl;
      const response = await fetch('/api/cache/clear', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rssUrl: targetUrl }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        const source = getSourceFromUrl(targetUrl);
        setCacheStats(prev => ({
          ...prev,
          [source]: { totalEntries: 0, lastUpdated: new Date().toISOString(), cacheSize: 0 },
        }));
        toast.success(`Cache cleared for ${source}`);
      } else {
        toast.error(data.error || "Failed to clear cache");
      }
    } catch (error) {
      console.error("Error clearing cache:", error);
      toast.error("Failed to clear cache");
    }
  };

  const handleClearAllCaches = async () => {
    try {
      const response = await fetch('/api/cache/clear-all', {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (data.success) {
        setCacheStats({});
        toast.success("All caches cleared");
      } else {
        toast.error(data.error || "Failed to clear all caches");
      }
    } catch (error) {
      console.error("Error clearing all caches:", error);
      toast.error("Failed to clear all caches");
    }
  };

  const getSourceFromUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace(/\./g, '_');
    } catch {
      return 'unknown_source';
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  useEffect(() => {
    // Load cache stats for default sources on page load
    defaultRssUrls.forEach(url => {
      handleGetCacheStats(url);
    });
  }, []);

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Cache Management</h1>
        <p className="text-muted-foreground mb-6">
          View and manage cached article embeddings to optimize performance and reduce API costs
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input
              value={rssUrl}
              onChange={(e) => setRssUrl(e.target.value)}
              placeholder="Enter RSS URL to check cache"
              className="w-full"
            />
          </div>
          <Button 
            onClick={() => handleGetCacheStats()} 
            disabled={isLoading}
            className="sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Check Cache
              </>
            )}
          </Button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-2">Quick RSS URLs:</p>
          <div className="flex flex-wrap gap-2">
            {defaultRssUrls.map((url, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => setRssUrl(url)}
                className="text-xs"
              >
                {url.includes("nytimes") ? "NYT" : 
                 url.includes("bbci") ? "BBC" : 
                 url.includes("cnn") ? "CNN" : 
                 url.includes("reuters") ? "Reuters" : "RSS"}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Cache Statistics */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Cache Statistics</h2>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleClearAllCaches}
            className="flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Clear All Caches
          </Button>
        </div>

        {Object.keys(cacheStats).length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Database className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                No cache data found. Check cache for RSS sources to see statistics.
              </p>
              <Button onClick={() => handleGetCacheStats()}>
                Check Cache
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {Object.entries(cacheStats).map(([source, stats]) => (
              <Card key={source}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                        <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{source}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          RSS source cache
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleClearCache()}
                      className="flex items-center gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {stats.totalEntries}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Cached Articles
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatBytes(stats.cacheSize)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Cache Size
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">
                        {formatDate(stats.lastUpdated)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Last Updated
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center gap-2">
                    <Badge variant="secondary">
                      {stats.totalEntries > 0 ? "Active" : "Empty"}
                    </Badge>
                    {stats.totalEntries > 0 && (
                      <Badge variant="outline">
                        ~{Math.round(stats.cacheSize / 1024)}KB
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Cache Information */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>About Caching</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">Benefits</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Reduces OpenAI API costs</li>
                <li>• Improves response times</li>
                <li>• Avoids re-embedding same articles</li>
                <li>• Automatic cache invalidation (7 days)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Cache Details</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Stored in JSON files</li>
                <li>• Cache key: MD5(title + snippet)</li>
                <li>• Location: .cache/embeddings/</li>
                <li>• Separate cache per RSS source</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 