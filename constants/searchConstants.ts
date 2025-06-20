/**
 * Constants for search functionality
 * Author: Razi Berg
 */

// ======================= Search Configuration =======================

export const SEARCH_DEFAULTS = {
  MAX_PAGES: 5,
  MAX_THREADS: 3,
  QUICK_SEARCH_PAGES: 1,
} as const;

export const SEARCH_LIMITS = {
  MIN_PAGES: 1,
  MAX_PAGES_ALLOWED: 10,
  MIN_THREADS: 1,
  MAX_THREADS_ALLOWED: 5,
} as const;
