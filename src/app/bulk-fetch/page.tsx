"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { 
  Loader2, 
  Database, 
  Zap, 
  CheckCircle, 
  XCircle, 
  Globe,
  FileText,
  Brain
} from "lucide-react";
import { toast } from "sonner";
import { RSS_FEEDS, getCategories, type RSSFeed } from "@/lib/rss-config";

interface BulkFetchResult {
  feed: {
    name: string;
    url: string;
    category: string;
  };
  success: boolean;
  count: number;
  articles?: any[];
  error?: string;
}

interface BulkFetchResponse {
  success: boolean;
  totalFeeds: number;
  totalArticles: number;
  results: BulkFetchResult[];
  summary: {
    successfulFeeds: number;
    failedFeeds: number;
    totalArticlesFetched: number;
    totalArticlesWithEmbeddings: number;
  };
}

export default function BulkFetchPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<BulkFetchResult[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [includeEmbeddings, setIncludeEmbeddings] = useState(true);
  const [maxFeeds, setMaxFeeds] = useState(33);

  const categories = getCategories();
  const totalFeeds = RSS_FEEDS.length;

  const handleBulkFetch = async () => {
    setIsLoading(true);
    setProgress(0);
    setResults([]);
    setSummary(null);

    try {
      const response = await fetch('/api/embeddings/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          categories: selectedCategories.length > 0 ? selectedCategories : [],
          maxFeeds,
          includeEmbeddings
        }),
      });

      const data: BulkFetchResponse = await response.json();

      if (data.success) {
        setResults(data.results);
        setSummary(data.summary);
        
        const successCount = data.summary.successfulFeeds;
        const totalCount = data.results.length;
        
        toast.success(
          `Bulk fetch completed! ${successCount}/${totalCount} feeds successful, ${data.summary.totalArticlesFetched} articles fetched`
        );
      } else {
        toast.error(data.error || "Bulk fetch failed");
      }
    } catch (error) {
      console.error("Error during bulk fetch:", error);
      toast.error("Failed to perform bulk fetch");
    } finally {
      setIsLoading(false);
      setProgress(100);
    }
  };

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const getFeedsByCategory = (category: string) => {
    return RSS_FEEDS.filter(feed => feed.category === category);
  };

  const getSelectedFeedsCount = () => {
    if (selectedCategories.length === 0) return totalFeeds;
    return RSS_FEEDS.filter(feed => selectedCategories.includes(feed.category)).length;
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Bulk RSS Fetch</h1>
        <p className="text-muted-foreground mb-6">
          Fetch articles from multiple RSS feeds at once with optional AI embeddings
        </p>
      </div>

      {/* Configuration Section */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Globe className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <CardTitle>Configuration</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Category Selection */}
          <div>
            <h3 className="font-medium mb-3">Select Categories</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.map((category) => {
                const feedCount = getFeedsByCategory(category).length;
                return (
                  <div key={category} className="flex items-center space-x-2">
                    <Checkbox
                      id={category}
                      checked={selectedCategories.length === 0 || selectedCategories.includes(category)}
                      onCheckedChange={() => handleCategoryToggle(category)}
                    />
                    <label htmlFor={category} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      {category} ({feedCount})
                    </label>
                  </div>
                );
              })}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {selectedCategories.length === 0 
                ? `All ${totalFeeds} feeds will be processed`
                : `${getSelectedFeedsCount()} feeds selected from ${selectedCategories.join(', ')}`
              }
            </p>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Max Feeds to Process</label>
              <input
                type="number"
                min="1"
                max={totalFeeds}
                value={maxFeeds}
                onChange={(e) => setMaxFeeds(parseInt(e.target.value) || 1)}
                className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="embeddings"
                checked={includeEmbeddings}
                onCheckedChange={(checked) => setIncludeEmbeddings(checked as boolean)}
              />
              <label htmlFor="embeddings" className="text-sm font-medium leading-none">
                Generate AI Embeddings
              </label>
            </div>
          </div>

          {/* Start Button */}
          <Button 
            onClick={handleBulkFetch} 
            disabled={isLoading}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing {getSelectedFeedsCount()} feeds...
              </>
            ) : (
              <>
                <Zap className="mr-2 h-5 w-5" />
                Start Bulk Fetch
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Progress */}
      {isLoading && (
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-muted-foreground">
                This may take several minutes depending on the number of feeds and articles...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {summary && (
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{summary.successfulFeeds}</div>
                <div className="text-sm text-muted-foreground">Successful Feeds</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{summary.failedFeeds}</div>
                <div className="text-sm text-muted-foreground">Failed Feeds</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{summary.totalArticlesFetched}</div>
                <div className="text-sm text-muted-foreground">Articles Fetched</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{summary.totalArticlesWithEmbeddings}</div>
                <div className="text-sm text-muted-foreground">With Embeddings</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>Results</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results.map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {result.success ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <div>
                      <div className="font-medium">{result.feed.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {result.feed.category} • {result.count} articles
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={result.success ? "default" : "destructive"}>
                      {result.success ? "Success" : "Failed"}
                    </Badge>
                    {result.success && includeEmbeddings && (
                      <Brain className="h-4 w-4 text-purple-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 