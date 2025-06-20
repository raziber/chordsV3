// Service for managing search history operations
// Author: Razi Berg

import DatabaseService from "./databaseService";

export class SearchHistoryService {
  /**
   * Saves a search term to history with the result count after a delay
   * This allows the UI to update before capturing the final result count
   */
  static async saveSearchWithResultCount<T>(
    userId: string,
    searchTerm: string,
    setResultsCallback: React.Dispatch<React.SetStateAction<T[]>>,
    delay: number = 500
  ): Promise<void> {
    if (!userId || !searchTerm.trim()) {
      return;
    }

    try {
      setTimeout(async () => {
        const resultCount = await new Promise<number>((resolve) => {
          setTimeout(() => {
            setResultsCallback((currentResults) => {
              resolve(currentResults.length);
              return currentResults;
            });
          }, 100);
        });

        await DatabaseService.addSearchHistory(
          userId,
          searchTerm.trim(),
          resultCount
        );
      }, delay);
    } catch (error) {
      console.error("❌ Error saving search history:", error);
    }
  }

  /**
   * Simplified version that saves search history immediately with a known result count
   */
  static async saveSearchHistory(
    userId: string,
    searchTerm: string,
    resultCount: number
  ): Promise<void> {
    if (!userId || !searchTerm.trim()) {
      return;
    }

    try {
      await DatabaseService.addSearchHistory(
        userId,
        searchTerm.trim(),
        resultCount
      );
    } catch (error) {
      console.error("❌ Error saving search history:", error);
    }
  }
}
