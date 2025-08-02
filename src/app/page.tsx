import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Settings, Brain, ArrowRight, Database, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-6 py-12">
        <main className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Welcome to AI Email
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Intelligent email processing with AI-powered embeddings
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle>Articles with Embeddings</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  View RSS articles with their AI-generated embedding vectors for semantic analysis and content understanding.
                </p>
                <Link href="/articles">
                  <Button className="w-full">
                    View Articles
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                    <Brain className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle>AI Processing</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Leverage OpenAI embeddings to analyze and categorize email content with advanced AI capabilities.
                </p>
                <Link href="/setup">
                  <Button variant="outline" className="w-full">
                    Configure AI
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Additional Feature Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <Database className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle>Cache Management</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Manage cached embeddings to optimize performance and reduce API costs with intelligent caching.
                </p>
                <Link href="/cache">
                  <Button variant="outline" className="w-full">
                    Manage Cache
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                    <Settings className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <CardTitle>Topic Setup</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Configure your preferred topics and categories for personalized content filtering and organization.
                </p>
                <Link href="/setup">
                  <Button variant="outline" className="w-full">
                    Setup Topics
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <Zap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle>Bulk RSS Fetch</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Fetch articles from all RSS feeds at once with AI embeddings for comprehensive content analysis.
                </p>
                <Link href="/bulk-fetch">
                  <Button variant="outline" className="w-full">
                    Bulk Fetch
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                  <Settings className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <CardTitle>Quick Actions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/articles">
                  <Button variant="outline" className="w-full h-12">
                    <FileText className="mr-2 h-5 w-5" />
                    Browse Articles
                  </Button>
                </Link>
                <Link href="/cache">
                  <Button variant="outline" className="w-full h-12">
                    <Database className="mr-2 h-5 w-5" />
                    View Cache
                  </Button>
                </Link>
                <Link href="/setup">
                  <Button variant="outline" className="w-full h-12">
                    <Settings className="mr-2 h-5 w-5" />
                    Setup Topics
                  </Button>
                </Link>
                <Link href="/articles">
                  <Button variant="outline" className="w-full h-12">
                    <Brain className="mr-2 h-5 w-5" />
                    Test Embeddings
                  </Button>
                </Link>
                <Link href="/bulk-fetch">
                  <Button variant="outline" className="w-full h-12">
                    <Zap className="mr-2 h-5 w-5" />
                    Bulk Fetch
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <footer className="mt-12 text-center text-gray-500 dark:text-gray-400">
            <p>Powered by Next.js, OpenAI, and RSS feeds</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
