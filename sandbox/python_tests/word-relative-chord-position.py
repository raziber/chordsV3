from typing import List, Dict, Optional, Any
from dataclasses import dataclass


@dataclass
class ChordWordRelativePosition:
    chordText: str
    chordPosition: float
    wordIndex: int
    wordText: str
    positionInWord: float  # 0=start, 1=end, fractional
    charStart: int
    charEnd: int


def chord_word_relative_positions(
    wordMeasurementComplete: bool,
    analysisComplete: bool,
    groups: List[Dict[str, Any]],
    wordBoundaries: List[Dict[str, Any]],
    wordCharWidths: Dict[int, List[float]]
) -> List[ChordWordRelativePosition]:
    if not wordMeasurementComplete or not analysisComplete:
        return []

    relevantGroups = [
        g for g in groups if g["type"] in ("word-chord", "multi-chord")
    ]

    results = []
    for group in relevantGroups:
        if "chords" not in group or group.get("wordIndex") is None:
            continue

        word = next((w for w in wordBoundaries if w["wordIndex"] == group["wordIndex"]), None)
        if word is None:
            continue

        charWidths = wordCharWidths.get(word["wordIndex"])

        for idx, chordText in enumerate(group["chords"]):
            chordPositions = group.get("chordPositions", [])
            chordPosition = (
                chordPositions[idx] if idx < len(chordPositions)
                else (word["start"] + word["end"]) / 2
            )

            relPos = chordPosition - word["start"]

            if not charWidths:
                width = word["end"] - word["start"] + 1
                positionInWord = relPos / width if width > 0 else 0.5
            else:
                totalWidth = sum(charWidths)
                accWidth = 0
                i = 0
                while i < int(relPos) and i < len(charWidths):
                    accWidth += charWidths[i]
                    i += 1
                frac = relPos - int(relPos)
                if i < len(charWidths) and frac > 0:
                    accWidth += charWidths[i] * frac
                positionInWord = accWidth / totalWidth if totalWidth > 0 else 0.5

            results.append(ChordWordRelativePosition(
                chordText=chordText,
                chordPosition=chordPosition,
                wordIndex=word["wordIndex"],
                wordText=word["text"],
                positionInWord=max(0, min(positionInWord, 1)),
                charStart=word["start"],
                charEnd=word["end"]
            ))

    return results


# Example test
groups = [
    {
        "type": "word-chord",
        "start": 0,
        "end": 4,
        "word": "This ",
        "chords": ["C"],
        "chordPositions": [1],
        "wordIndex": 0
    },
    {
        "type": "word-chord",
        "start": 5,
        "end": 7,
        "word": "is ",
        "chords": ["G"],
        "chordPositions": [5],
        "wordIndex": 1
    },
    {
        "type": "multi-chord",
        "start": 8,
        "end": 13,
        "word": "sample",
        "chords": ["Am", "F"],
        "chordPositions": [10.5, 11.5],
        "wordIndex": 2
    }
]

wordBoundaries = [
    {"wordIndex": 0, "text": "This ", "start": 0, "end": 4},
    {"wordIndex": 1, "text": "is ", "start": 5, "end": 7},
    {"wordIndex": 2, "text": "sample", "start": 8, "end": 13}
]

wordCharWidths = {
    0: [2, 2, 1, 1],
    1: [4, 1],
    2: [1, 1, 1, 1, 1, 1]
}

result = chord_word_relative_positions(True, True, groups, wordBoundaries, wordCharWidths)

import pandas as pd
df = pd.DataFrame([r.__dict__ for r in result])
print(df.to_string(index=False))