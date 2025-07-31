# Technical Specification: Lyric & Chord Positioning Logic

Author: Razi Berg

This document details the layout algorithm for positioning lyrics (blue boxes) and their associated chords (red boxes) within a responsive container. The goal is to provide a precise specification for a frontend developer to replicate this behavior exactly.

## Core Concepts & Terminology

**Container**: The main responsive area where content is rendered. Its width is the primary constraint for line wrapping.

**Line**: A virtual horizontal row within the container. A line contains one or more Groups. The height of a line is fixed and consists of:

- Red box height (top layer)
- Vertical spacing
- Blue box height (bottom layer)

**Word (Blue Box)**: Represents a single lyric. It has a measured width and is positioned on the bottom layer of each line.

**Chord (Red Box)**: Represents a musical chord. It has its own width and is associated with a specific Word. Positioned on the top layer of each line with higher z-index.

**Chord Offset (centerOffset)**: This crucial property defines the Chord's horizontal position relative to its associated Word. It represents the distance from the Word's left edge to the Chord's desired center point.

**Group**: A Word and its associated Chord (if one exists). The layout logic treats this pair as a single unit for placement and collision detection.

**Red-Only Groups**: Special groups that contain only a Chord with no visible Word. The Word width is set equal to the Chord width for layout calculations, and the centerOffset is set to half the width to center the Chord perfectly.

## Layout State Variables

The algorithm relies on three key state variables that are updated as each Group is processed:

**currentX**: The horizontal starting position (x-coordinate) for the next Word to be placed on the current Line.

**currentY**: The vertical starting position (y-coordinate) for the current Line.

**lastRedBoxEndOnLine**: The x-coordinate of the right edge of the most recently placed Chord on the current Line. This is essential for preventing Chords from overlapping each other. It is reset to -Infinity at the start of each new line.

## The Layout Algorithm: A Step-by-Step Breakdown

The algorithm iterates through each Group one by one, calculating positions for both the Word and its associated Chord (if present).

### Step 1: Tentative Word Placement

For each Group in the sequence:

**Tentative Word Position**: The Word's initial potential x-coordinate (blueX_tentative) is set to the current value of currentX.

```javascript
let blueX_tentative = currentX;
let finalBlueX = blueX_tentative;
```

### Step 2: Chord Position Calculation & Group Shifting

If a Chord exists for this Word, its position is calculated and constraints are applied:

**Ideal Chord Position**: The Chord's ideal starting x-coordinate (redX_ideal) is calculated to center it based on its centerOffset:

```javascript
let redX_ideal = blueX_tentative + scaledRedOffset - scaledRedWidth / 2;
```

**Constraint Application**: Two constraints must be satisfied:

- The Chord cannot be positioned before x=0 (left boundary)
- The Chord cannot overlap the previous Chord on the same line

These constraints are combined to find the minimum allowed x-coordinate:

```javascript
const minRedX = Math.max(0, lastRedBoxEndOnLine + BOX_MARGIN);
```

**Group Shifting**: If the ideal position violates constraints, the entire Group shifts right:

```javascript
const shift = Math.max(0, minRedX - redX_ideal);
finalBlueX = blueX_tentative + shift;
finalRedX = redX_ideal + shift;
```

### Step 3: Group Boundary Calculation

The rightmost edge of the Group is calculated to determine if it fits on the current line:

```javascript
if (data.redInfo) {
  groupEndPosition = Math.max(
    finalBlueX + scaledBlueWidth,
    finalRedX + scaledRedWidth
  );
} else {
  groupEndPosition = finalBlueX + scaledBlueWidth;
}
```

### Step 4: Line Wrapping Logic

**Wrapping Condition**: If the Group extends beyond the container width AND the Word isn't at the start of the line:

```javascript
if (groupEndPosition > containerWidth && finalBlueX > 0) {
  // Wrap to new line
}
```

**Wrapping Action**:

1. Increment currentY by the total row height plus margin
2. Reset currentX to 0
3. Reset lastRedBoxEndOnLine to -Infinity
4. Recalculate positions for the current Group on the new line

### Step 5: State Updates for Next Iteration

After positioning the current Group:

**Update Chord Collision Boundary**: If a Chord was placed, update the collision boundary:

```javascript
if (data.redInfo) {
  lastRedBoxEndOnLine = finalRedX + scaledRedWidth;
}
```

**Update Next Word Position**: The starting position for the next Word is determined exclusively by the current Word's position and width:

```javascript
currentX = finalBlueX + scaledBlueWidth + BOX_MARGIN;
```

This separation ensures that Chords can overlap subsequent Words while Words maintain their natural flow.

## Vertical Positioning

**Chord Layer**: Chords are positioned on the top layer at y-coordinate = currentY

**Word Layer**: Words are positioned on the bottom layer at y-coordinate = currentY + RED_BOX_HEIGHT + VERTICAL_SPACING

**Layer Stacking**: Red boxes have a higher z-index (2) than blue boxes (z-index: 1), ensuring Chords always appear above Words when they overlap.

## Key Implementation Details

**Zoom Scaling**: All dimensions (widths, heights, margins, offsets) are scaled by the zoom level during rendering.

**Red-Only Groups**: Some groups contain only Chords with no visible Words:

- `isBlueVisible: false` flag prevents Word rendering
- `blueWidth` is set equal to `redWidth` for layout calculations
- `centerOffset` is set to `redWidth / 2` to center the Chord perfectly

**Wrapping Prevention**: A Group will only wrap to a new line if its `finalBlueX > 0`, preventing infinite wrapping of oversized Groups.

**Container Height**: The container height is dynamically calculated based on the lowest positioned Group plus its height.

This algorithm ensures proper spacing, prevents overlaps between Chords, allows controlled overlap between Chords and subsequent Words, and handles responsive layout changes gracefully.
