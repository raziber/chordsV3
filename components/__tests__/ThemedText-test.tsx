import * as React from "react";
import { render } from "@testing-library/react-native";
import { ThemedText } from "../ThemedText";

// Mock the useThemeColor hook
jest.mock("@/hooks/useThemeColor", () => ({
  useThemeColor: () => "#11181C", // Return a default color
}));

describe("ThemedText", () => {
  it("renders correctly with default props", () => {
    const { getByText } = render(<ThemedText>Test text</ThemedText>);

    expect(getByText("Test text")).toBeTruthy();
  });

  it("renders with custom type", () => {
    const { getByText } = render(
      <ThemedText type="title">Title text</ThemedText>
    );

    expect(getByText("Title text")).toBeTruthy();
  });

  it("applies custom colors", () => {
    const { getByText } = render(
      <ThemedText lightColor="#FF0000" darkColor="#00FF00">
        Colored text
      </ThemedText>
    );

    expect(getByText("Colored text")).toBeTruthy();
  });
});
