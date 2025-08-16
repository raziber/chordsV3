# LyricsWithChords Component Guide

## Overview

The `LyricsWithChords` component is a self-contained, reusable component that displays lyrics with positioned chords above them. It handles all the complex measurement and positioning logic internally while providing a simple API for integration anywhere in the app.

## Basic Usage

```tsx
import { LyricsWithChords } from "@/components/LyricsWithChords";
import { ChordData } from "@/types/chordVisualizer.types";

// Define your lyrics and chords
const lyrics = "Love of my life - you've hurt me";
const chords: ChordData[] = [
  { text: "A", position: 0.5 },
  { text: "F#m", position: 26.5 },
];

// Use the component
<LyricsWithChords lyrics={lyrics} chords={chords} />;
```

## Props

| Prop             | Type          | Required | Description                        |
| ---------------- | ------------- | -------- | ---------------------------------- |
| `lyrics`         | `string`      | Yes      | The lyrics text to display         |
| `chords`         | `ChordData[]` | Yes      | Array of chord data with positions |
| `containerStyle` | `any`         | No       | Optional container style override  |

## ChordData Type

```tsx
interface ChordData {
  text: string; // The chord name (e.g., "A", "F#m", "Bm7")
  position: number; // Character position in the lyrics (can be fractional)
}
```

## Scale Controls

The `ScaleControls` component provides sliders for adjusting text and chord scaling. Scale settings are automatically persisted to the database and shared across all `LyricsWithChords` components.

### Basic Scale Controls

```tsx
import { ScaleControls } from "@/components/ScaleControls";

<ScaleControls title="Scale Settings" />;
```

### Customized Scale Controls

```tsx
<ScaleControls
  title="Text Size"
  showTextScale={true}
  showChordScale={false}
  minScale={0.8}
  maxScale={1.5}
  showPresets={true}
/>
```

### Scale Controls Props

| Prop             | Type      | Default            | Description              |
| ---------------- | --------- | ------------------ | ------------------------ |
| `showTextScale`  | `boolean` | `true`             | Show text scale slider   |
| `showChordScale` | `boolean` | `true`             | Show chord scale slider  |
| `title`          | `string`  | `"Scale Settings"` | Title for the controls   |
| `containerStyle` | `any`     | -                  | Container style override |
| `minScale`       | `number`  | `0.65`             | Minimum scale value      |
| `maxScale`       | `number`  | `2.0`              | Maximum scale value      |
| `stepSize`       | `number`  | `0.01`             | Slider step size         |
| `showPresets`    | `boolean` | `true`             | Show preset buttons      |

## Features

- ✅ **Self-contained**: All measurement and positioning logic included
- ✅ **Database persistence**: Scale settings saved automatically
- ✅ **Reusable**: Drop-in component for any screen
- ✅ **Responsive**: Handles text wrapping and chord positioning
- ✅ **Clean API**: Simple props interface
- ✅ **No debugging clutter**: Production-ready without debug features
- ✅ **Separate controls**: Scale controls can be placed anywhere
- ✅ **Fast loading**: Character widths are premeasured and cached

## Examples

### Multiple Lines

```tsx
const verse1 = "Love of my life - you've hurt me";
const verse1Chords = [
  { text: "A", position: 0.5 },
  { text: "F#m", position: 26.5 },
];

const verse2 = "You've broken my heart and now you leave me";
const verse2Chords = [
  { text: "G#m", position: 0 },
  { text: "Bm", position: 14.5 },
  { text: "E", position: 34 },
];

<View>
  <LyricsWithChords lyrics={verse1} chords={verse1Chords} />
  <LyricsWithChords lyrics={verse2} chords={verse2Chords} />
</View>;
```

### With Custom Styling

```tsx
<LyricsWithChords
  lyrics="Your lyrics here"
  chords={chordsArray}
  containerStyle={{
    marginVertical: 8,
    padding: 12,
    backgroundColor: "#2a2a2a",
    borderRadius: 8,
  }}
/>
```

### Scale Controls in Settings Screen

```tsx
// In a settings screen or modal
<ScaleControls
  title="Display Settings"
  showPresets={false}
  minScale={0.7}
  maxScale={1.8}
/>
```

## Migration from Complex Implementation

If you're replacing a complex chord visualization setup:

**Before** (complex setup):

```tsx
// Hundreds of lines of measurement, positioning, hooks, etc.
const [measurementComplete, setMeasurementComplete] = useState(false);
// ... many more state variables and hooks
```

**After** (simple):

```tsx
<LyricsWithChords lyrics={lyrics} chords={chords} />
```

## Notes

- Chord positions are in character indices (can be fractional for precise positioning)
- Leading spaces in lyrics are automatically handled and removed
- The component automatically adjusts chord positions when removing leading spaces
- Scale settings persist across app sessions and are shared between all instances
- No manual measurement or layout calculation required
