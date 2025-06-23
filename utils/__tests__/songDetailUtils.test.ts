import { createSlideAnimation, processTextLayout } from "../songDetailUtils";
import { MODAL_ANIMATION_DURATION } from "@/constants/songDetailConstants";
import { Animated, Dimensions } from "react-native";
const mockAnimation = { start: jest.fn() };

jest.mock("react-native", () => {
  const Value = jest.fn().mockImplementation(function (this: any, value: number) {
    this._value = value;
    this.setValue = jest.fn((v: number) => {
      this._value = v;
    });
  });
  return {
    Animated: {
      Value,
      timing: jest.fn(() => mockAnimation),
    },
    Dimensions: {
      get: jest.fn(() => ({ height: 800 })),
    },
  };
});

describe("createSlideAnimation", () => {
  it("returns slide animation helpers", () => {
    const { slideAnim, slideUp, slideDown } = createSlideAnimation();
    expect((Animated as any).Value).toHaveBeenCalledWith(800);
    expect(typeof slideAnim).toBe("object");
    expect(typeof slideUp).toBe("function");
    expect(typeof slideDown).toBe("function");
  });

  it("slideUp triggers upward animation", () => {
    const { slideAnim, slideUp } = createSlideAnimation();
    const spySetValue = (slideAnim as any).setValue;
    const result = slideUp();
    expect(spySetValue).toHaveBeenCalledWith(800);
    expect(Animated.timing).toHaveBeenCalledWith(slideAnim, {
      toValue: 0,
      duration: MODAL_ANIMATION_DURATION,
      useNativeDriver: true,
    });
    expect(result).toBe(mockAnimation);
  });

  it("slideDown triggers downward animation", () => {
    const { slideAnim, slideDown } = createSlideAnimation();
    const result = slideDown();
    expect(Animated.timing).toHaveBeenCalledWith(slideAnim, {
      toValue: 800,
      duration: MODAL_ANIMATION_DURATION,
      useNativeDriver: true,
    });
    expect(result).toBe(mockAnimation);
  });
});

describe("processTextLayout", () => {
  it("returns empty array for invalid input", () => {
    const result = processTextLayout({ nativeEvent: { lines: [] } }, "");
    expect(result).toEqual([]);
  });

  it("processes lines correctly", () => {
    const event = {
      nativeEvent: {
        lines: [
          { text: "abc", width: 30, height: 10 },
          { text: "d", width: 10, height: 8 },
        ],
      },
    };
    const output = processTextLayout(event, "abcd");
    expect(output).toEqual([
      {
        startIndex: 0,
        endIndex: 2,
        width: 30,
        height: 10,
        positions: [{ x: 0 }, { x: 15 }, { x: 30 }],
      },
      {
        startIndex: 3,
        endIndex: 3,
        width: 10,
        height: 8,
        positions: [{ x: 0 }],
      },
    ]);
  });
});
