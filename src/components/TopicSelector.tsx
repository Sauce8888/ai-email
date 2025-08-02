"use client";

import { useState } from "react";

const TOPICS = [
  "Artificial Intelligence",
  "Tech Startups",
  "Politics",
  "Climate",
  "Design",
  "Sports",
  "Space",
  "Movies",
  "Health",
  "Gaming",
  "Finance",
  "Productivity",
];

interface TopicSelectorProps {
  onSubmit: (topics: string[]) => void;
}

export default function TopicSelector({ onSubmit }: TopicSelectorProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const handleToggleTopic = (topic: string) => {
    setSelected((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = () => {
    onSubmit(selected);
  };

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-semibold">What do you want to read about?</h2>
      <div className="flex flex-wrap gap-2">
        {TOPICS.map((topic) => (
          <button
            key={topic}
            onClick={() => handleToggleTopic(topic)}
            className={`px-3 py-2 rounded-full border transition-colors ${
              selected.includes(topic)
                ? "bg-black text-white border-black"
                : "bg-white text-black border-gray-300 hover:border-gray-400"
            }`}
            aria-pressed={selected.includes(topic)}
            aria-label={`Select ${topic} topic`}
          >
            {topic}
          </button>
        ))}
      </div>
      <button
        onClick={handleSubmit}
        className="mt-4 px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50 hover:bg-blue-700 transition-colors"
        disabled={selected.length === 0}
        aria-label="Continue with selected topics"
      >
        Continue
      </button>
    </div>
  );
} 