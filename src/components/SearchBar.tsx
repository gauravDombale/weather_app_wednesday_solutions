"use client";

import { useState, useRef } from "react";
import { Search, Loader2 } from "lucide-react";

interface SearchBarProps {
  onSearch: (city: string) => void;
  isLoading: boolean;
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSearch(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <div className="search-wrapper">
        <div className="search-icon-left">
          <Search size={20} />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search any city... (e.g. Mumbai, London)"
          className="search-input"
          disabled={isLoading}
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="submit"
          className="search-btn"
          disabled={isLoading || !value.trim()}
          aria-label="Search weather"
        >
          {isLoading ? (
            <Loader2 size={18} className="spin" />
          ) : (
            <span>Search</span>
          )}
        </button>
      </div>
    </form>
  );
}
