/**
 * In-memory TTL cache.
 * A generic key-value store where each entry expires after a configurable TTL.
 * Runs entirely in the Node.js process — no external dependencies.
 */

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
  value: T;
  expiresAt: number; // unix ms
  createdAt: number;
}

export class InMemoryCache<T = unknown> {
  private store = new Map<string, CacheEntry<T>>();

  /** Store a value with the given TTL (defaults to 5 min). */
  set(key: string, value: T, ttlMs: number = DEFAULT_TTL_MS): void {
    const now = Date.now();
    this.store.set(key, {
      value,
      expiresAt: now + ttlMs,
      createdAt: now,
    });
  }

  /** Retrieve a value. Returns `undefined` if missing or expired. */
  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value;
  }

  /** Returns true if the key exists and has not expired. */
  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  /** Remove a specific key. */
  delete(key: string): void {
    this.store.delete(key);
  }

  /** Remove all expired entries. Call periodically to prevent memory leaks. */
  prune(): number {
    const now = Date.now();
    let pruned = 0;
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
        pruned++;
      }
    }
    return pruned;
  }

  /** Total number of entries (including potentially stale ones). */
  get size(): number {
    return this.store.size;
  }

  /** Clear the entire cache. */
  clear(): void {
    this.store.clear();
  }

  /** Metadata about a cache entry (for debugging/logging). */
  getMetadata(key: string): { createdAt: number; expiresAt: number; ttlRemaining: number } | null {
    const entry = this.store.get(key);
    if (!entry || Date.now() > entry.expiresAt) return null;
    return {
      createdAt: entry.createdAt,
      expiresAt: entry.expiresAt,
      ttlRemaining: entry.expiresAt - Date.now(),
    };
  }
}

import type { WeatherData } from "./types";

// Singleton cache instance used throughout the app
export const weatherCache = new InMemoryCache<WeatherData>();
