export interface RSSFeed {
  name: string;
  url: string;
  category: string;
  description: string;
  language: string;
}

export const RSS_FEEDS: RSSFeed[] = [
  // News Sources
  {
    name: "CNN – Top Stories",
    url: "http://rss.cnn.com/rss/cnn_topstories.rss",
    category: "News",
    description: "Top stories from CNN",
    language: "en"
  },
  {
    name: "NYTimes – Homepage",
    url: "http://feeds.nytimes.com/nyt/rss/HomePage",
    category: "News",
    description: "Top stories from The New York Times homepage",
    language: "en"
  },
  {
    name: "BBC News – World",
    url: "http://feeds.bbci.co.uk/news/world/rss.xml",
    category: "News",
    description: "World news from BBC News",
    language: "en"
  },
  {
    name: "Reuters – Top Stories",
    url: "http://feeds.reuters.com/reuters/topNews",
    category: "News",
    description: "Top news stories from Reuters",
    language: "en"
  },
  {
    name: "Time Magazine – Top Stories",
    url: "https://time.com/feed/",
    category: "News",
    description: "Top stories from Time Magazine",
    language: "en"
  },
  {
    name: "Washington Post – Politics",
    url: "http://feeds.washingtonpost.com/rss/politics",
    category: "News",
    description: "Politics news from The Washington Post",
    language: "en"
  },
  {
    name: "Vox – All",
    url: "https://www.vox.com/rss/index.xml",
    category: "News",
    description: "All news and analysis from Vox",
    language: "en"
  },
  {
    name: "Huffington Post",
    url: "https://www.huffpost.com/section/front-page/feed",
    category: "News",
    description: "Latest news from HuffPost",
    language: "en"
  },
  {
    name: "Yahoo News",
    url: "https://www.yahoo.com/news/rss",
    category: "News",
    description: "Latest news from Yahoo News",
    language: "en"
  },
  
  // Technology Sources
  {
    name: "TechCrunch",
    url: "http://feeds.feedburner.com/TechCrunch/",
    category: "Technology",
    description: "Latest technology news and startup information",
    language: "en"
  },
  {
    name: "Wired",
    url: "https://www.wired.com/feed/rss",
    category: "Technology",
    description: "Technology, science, and culture news from Wired",
    language: "en"
  },
  {
    name: "NYTimes – Technology",
    url: "http://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
    category: "Technology",
    description: "Technology news and analysis from The New York Times",
    language: "en"
  },
  {
    name: "Mashable",
    url: "http://feeds.mashable.com/Mashable",
    category: "Technology",
    description: "Digital culture and technology news from Mashable",
    language: "en"
  },
  {
    name: "Gizmodo",
    url: "https://gizmodo.com/rss",
    category: "Technology",
    description: "Technology and gadget news from Gizmodo",
    language: "en"
  },
  {
    name: "The Verge",
    url: "https://www.theverge.com/rss/index.xml",
    category: "Technology",
    description: "Technology news and reviews from The Verge",
    language: "en"
  },
  {
    name: "Ars Technica",
    url: "http://feeds.arstechnica.com/arstechnica/index",
    category: "Technology",
    description: "Technology news and analysis for IT professionals",
    language: "en"
  },
  
  // Business Sources
  {
    name: "Fortune",
    url: "https://fortune.com/feed",
    category: "Business",
    description: "Business news and analysis from Fortune",
    language: "en"
  },
  {
    name: "Harvard Business Review",
    url: "https://hbr.org/feed",
    category: "Business",
    description: "Business insights and management research from HBR",
    language: "en"
  },
  {
    name: "Business Insider",
    url: "https://www.businessinsider.com/rss",
    category: "Business",
    description: "Business news and financial insights from Business Insider",
    language: "en"
  },
  {
    name: "Entrepreneur",
    url: "https://www.entrepreneur.com/page/rss",
    category: "Business",
    description: "Entrepreneurship and small business news from Entrepreneur",
    language: "en"
  },
  {
    name: "Economist – Latest",
    url: "https://www.economist.com/latest/rss.xml",
    category: "Business",
    description: "Latest business and economic news from The Economist",
    language: "en"
  },
  {
    name: "McKinsey",
    url: "https://www.mckinsey.com/insights/rss",
    category: "Business",
    description: "Business insights and research from McKinsey",
    language: "en"
  },
  
  // Politics Sources
  {
    name: "CNN Politics",
    url: "http://rss.cnn.com/rss/cnn_allpolitics.rss",
    category: "Politics",
    description: "Political news and analysis from CNN",
    language: "en"
  },
  {
    name: "HuffPost Politics",
    url: "https://www.huffpost.com/section/politics/feed",
    category: "Politics",
    description: "Political news and commentary from HuffPost",
    language: "en"
  },
  {
    name: "Politico",
    url: "https://www.politico.com/rss/politics08.xml",
    category: "Politics",
    description: "Political news and analysis from Politico",
    language: "en"
  },
  {
    name: "The Nation",
    url: "https://www.thenation.com/feed/?post_type=article",
    category: "Politics",
    description: "Progressive political commentary from The Nation",
    language: "en"
  },
  {
    name: "MSNBC",
    url: "http://www.msnbc.com/feeds/latest",
    category: "Politics",
    description: "Latest political news from MSNBC",
    language: "en"
  },
  
  // Sports Sources
  {
    name: "BBC Sport",
    url: "http://feeds.bbci.co.uk/sport/rss.xml?edition=uk",
    category: "Sports",
    description: "Sports news from BBC Sport",
    language: "en"
  },
  {
    name: "ESPN – Top Headlines",
    url: "https://www.espn.com/espn/rss/news",
    category: "Sports",
    description: "Top sports headlines from ESPN",
    language: "en"
  },
  {
    name: "Yahoo Sports",
    url: "https://sports.yahoo.com/top/rss.xml",
    category: "Sports",
    description: "Top sports news from Yahoo Sports",
    language: "en"
  },
  {
    name: "CBS Sports",
    url: "https://www.cbssports.com/rss/headlines/",
    category: "Sports",
    description: "Sports headlines from CBS Sports",
    language: "en"
  },
  
  // Science Sources (keeping existing ones)
  {
    name: "Nature",
    url: "https://www.nature.com/nature.rss",
    category: "Science",
    description: "Latest research and scientific discoveries from Nature",
    language: "en"
  },
  {
    name: "Science Magazine",
    url: "https://www.science.org/rss/news_current.xml",
    category: "Science",
    description: "Latest science news and research from Science Magazine",
    language: "en"
  }
];

/**
 * Get RSS feeds by category
 */
export const getFeedsByCategory = (category: string): RSSFeed[] => {
  return RSS_FEEDS.filter(feed => feed.category === category);
};

/**
 * Get all available categories
 */
export const getCategories = (): string[] => {
  const categories = RSS_FEEDS.map(feed => feed.category);
  return [...new Set(categories)]; // Remove duplicates
};

/**
 * Get default RSS URL (first feed)
 */
export const getDefaultRssUrl = (): string => {
  return RSS_FEEDS[0]?.url || "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml";
};

/**
 * Get all RSS URLs as a simple array (for backward compatibility)
 */
export const getAllRssUrls = (): string[] => {
  return RSS_FEEDS.map(feed => feed.url);
};

/**
 * Find RSS feed by URL
 */
export const findFeedByUrl = (url: string): RSSFeed | undefined => {
  return RSS_FEEDS.find(feed => feed.url === url);
};

/**
 * Get RSS feeds by language
 */
export const getFeedsByLanguage = (language: string): RSSFeed[] => {
  return RSS_FEEDS.filter(feed => feed.language === language);
}; 