"use client";

import { useEffect, useState } from "react";
import TopicSelector from "@/components/TopicSelector";

const STORAGE_KEY = "user-topics";

export default function SetupPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user already has topics stored
    const storedTopics = localStorage.getItem(STORAGE_KEY);
    if (storedTopics) {
      console.log("Found stored topics:", JSON.parse(storedTopics));
      // You could redirect to main app here if topics are already set
    }
    setIsLoading(false);
  }, []);

  const handleSubmit = (topics: string[]) => {
    console.log("Selected topics:", topics);
    
    // Store in localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
    
    // Optional: Show success message or redirect
    alert(`Successfully saved ${topics.length} topics!`);
    
    // You can redirect to main app here
    // router.push('/dashboard');
  };

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return <TopicSelector onSubmit={handleSubmit} />;
} 