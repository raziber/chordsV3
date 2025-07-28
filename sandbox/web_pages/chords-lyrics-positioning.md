# Technical Specification: Lyric & Chord Positioning Logic

Author: Razi Berg

This document details the layout algorithm for positioning lyrics (blue boxes) and their associated chords (red boxes) within a responsive container. The goal is to provide a precise specification for a frontend developer to replicate this behavior exactly.

## Core Concepts & Terminology

**Container**: The main responsive area where content is rendered. Its width is the primary constraint for line wrapping.

**Line**: A virtual horizontal row within the container. A line contains one or more Groups. The height of a line is fixed.

**Word (Blue Box)**: Represents a single lyric. It has a measured width.

**Chord (Red Box)**: Represents a musical chord. It has its own width and is associated with a specific Word.

**Chord Offset (centerOffset)**: This crucial property defines the Chord's horizontal position relative to its associated Word. It represents the distance from the Word's left edge to the Chord's desired center point.

**Group**: A Word and its associated Chord (if one exists). The layout logic often treats this pair as a single unit for initial placement and collision detection.

## Layout State Variables

The algorithm relies on three key state variables that are updated as each Word is processed:

**currentX**: The horizontal starting position (x-coordinate) for the next Word to be placed on the current Line.

**currentY**: The vertical starting position (y-coordinate) for the current Line.

**lastRedBoxEndOnLine**: The x-coordinate of the right edge of the most recently placed Chord on the current Line. This is essential for preventing Chords from overlapping each other. It is reset to -Infinity at the start of each new line.

## The Layout Algorithm: A Step-by-Step Breakdown

The algorithm iterates through each Word one by one, calculating its position and the position of its associated Chord.

### Step 1: Tentative Word & Chord Placement

For each Word in the sequence:

**Tentative Word Position**: The Word's initial potential x-coordinate (blueX_tentative) is set to the current value of currentX.

**Ideal Chord Position**: If a Chord exists for this Word, its ideal starting x-coordinate (redX_ideal) is calculated to center it based on its centerOffset.

```
redX_ideal = blueX_tentative + chord.centerOffset - (chord.width / 2)
```

### Step 2: Applying Chord Constraints & Shifting the Group

A Chord has two primary placement constraints that must be satisfied. If they are not met by its redX_ideal position, the entire Group (both Word and Chord) must be shifted horizontally to the right.

**Constraint A: Left Boundary**: The Chord cannot be rendered outside the container's left edge (i.e., its x-coordinate cannot be less than 0).

**Constraint B: Chord Collision**: The Chord cannot overlap the previous Chord on the same line.

These two constraints are combined to find the absolute minimum allowed x-coordinate for the current Chord (minRedX):

```
minRedX = Math.max(0, lastRedBoxEndOnLine + BOX_MARGIN)
```

A shift value is then calculated. This is the distance the Group needs to move to the right to satisfy the constraints. If the Chord's ideal position is already valid, the shift will be 0.

```
shift = Math.max(0, minRedX - redX_ideal)
```

Finally, this shift is applied to get the final positions for the Word and Chord:

```
finalBlueX = blueX_tentative + shift
finalRedX = redX_ideal + shift
```

This ensures the Word and Chord move as a single unit to respect the Chord's layout rules, preserving their relative alignment.

### Step 3: Line Wrapping

After determining the final positions, the algorithm checks if the Group will fit on the current Line.

**Group Boundary Calculation**: The rightmost edge of the Group (groupEndPosition) is found by taking the maximum of the Word's right edge and the Chord's right edge.

```
groupEndPosition = Math.max(finalBlueX + word.width, finalRedX + chord.width)
```

**Wrapping Condition**: If the groupEndPosition is greater than the container.width, a line wrap is triggered.

**Wrapping Action**:

- currentY is incremented by the total height of a line plus the row margin.
- currentX is reset to 0.
- lastRedBoxEndOnLine is reset to -Infinity.
- Crucially, Step 2 is re-executed for the current Group using the new currentX and lastRedBoxEndOnLine values. This correctly calculates its position at the start of the new line.

### Step 4: Advancing to the Next Word (The Overlap Logic)

This is the key to allowing Chords to correctly overlap subsequent Words.

**Update Chord Collision Boundary**: If a Chord was placed in this iteration, lastRedBoxEndOnLine is updated to its right edge:

```
lastRedBoxEndOnLine = finalRedX + chord.width
```

**Update Next Word Position**: The starting position for the next Word (currentX) is determined exclusively by the position and width of the current Word (blue box). The Chord's position has no influence on this value.

```
currentX = finalBlueX + word.width + BOX_MARGIN
```

By setting currentX this way, the Word layout flows independently from the Chord layout. The Chords are essentially an overlay whose constraints can push Groups to the right, but whose own widths do not create extra space between Words. This is what produces the desired overlapping effect.
