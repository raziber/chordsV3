import AsyncStorage from "@react-native-async-storage/async-storage";
import CacheService from "../cacheService";

describe("cacheService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    return AsyncStorage.clear();
  });

  it("stores and retrieves values", async () => {
    await CacheService.setItem("foo", { bar: 1 });
    const result = await CacheService.getItem<{ bar: number }>("foo");
    expect(result).toEqual({ bar: 1 });
  });

  it("returns null for expired values", async () => {
    jest.useFakeTimers();
    await CacheService.setItem("exp", "test", 1000);
    jest.advanceTimersByTime(1500);
    const result = await CacheService.getItem("exp");
    expect(result).toBeNull();
    jest.useRealTimers();
  });
});
