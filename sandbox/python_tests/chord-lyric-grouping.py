import re
from typing import List, Dict, Optional, Any
from dataclasses import dataclass


@dataclass
class ChordData:
    position: float
    text: str


@dataclass
class Group:
    type: str  # "word only" | "chord only" | "word-chord" | "multi-chord"
    start: int
    end: int
    word: Optional[str] = None
    chords: Optional[List[str]] = None


@dataclass
class AnalysisResult:
    totalCharacters: int
    chordsAnalyzed: int
    groups: List[Group]


def chord_lyrics_analysis(
    chordMeasurementComplete: bool,
    wordMeasurementComplete: bool,
    originalLyrics: str,
    chordsToPosition: List[ChordData],
    chordMetricsMap: Dict[str, Any],
    wordMetricsMap: Dict[str, Any]
) -> Optional[AnalysisResult]:
    if not chordMeasurementComplete or not wordMeasurementComplete:
        return None

    # Prepare chord positions lookup
    chordPositionsMap: Dict[int, List[str]] = {}
    for chord in chordsToPosition:
        idx = int(chord.position)
        chordPositionsMap.setdefault(idx, []).append(chord.text)

    # Prepare word boundaries
    wordMatches = list(re.finditer(r'\S+(?:\s+)?', originalLyrics))
    wordBoundaries = []
    for match in wordMatches:
        text = match.group()
        if re.search(r'\s+$', text):
            text = re.sub(r'\s+$', ' ', text)
        start = match.start()
        end = start + len(text) - 1
        wordBoundaries.append({'start': start, 'end': end, 'text': text})

    # Grouping
    groups: List[Group] = []
    charIndex = 0
    wordIdx = 0
    while charIndex < len(originalLyrics):
        if wordIdx < len(wordBoundaries):
            word = wordBoundaries[wordIdx]
            if charIndex == word['start']:
                chordsInWord = []
                for i in range(word['start'], word['end'] + 1):
                    if i in chordPositionsMap:
                        chordsInWord.extend(chordPositionsMap[i])
                if not chordsInWord:
                    groups.append(Group("word only", word['start'], word['end'], word=word['text']))
                elif len(chordsInWord) == 1:
                    groups.append(Group("word-chord", word['start'], word['end'], word=word['text'], chords=chordsInWord))
                else:
                    groups.append(Group("multi-chord", word['start'], word['end'], word=word['text'], chords=chordsInWord))
                charIndex = word['end'] + 1
                wordIdx += 1
                continue
        if charIndex in chordPositionsMap:
            groups.append(Group("chord only", charIndex, charIndex, chords=chordPositionsMap[charIndex]))
        charIndex += 1

    chordsAnalyzed = sum(len(g.chords) for g in groups if g.chords)
    totalCharacters = len(originalLyrics)

    return AnalysisResult(totalCharacters, chordsAnalyzed, groups)


# Example test
chords = [ChordData(0, "C"), ChordData(5.6, "G"), ChordData(10, "Am"), ChordData(13, "F")]
#        "0123456789012345678901234567890"
lyrics = "   This is a    sample line"
result = chord_lyrics_analysis(True, True, lyrics, chords, {}, {})

import pandas as pd
def group_to_dict_with_quoted_word(g):
    d = g.__dict__.copy()
    if d.get('word') is not None:
        d['word'] = f'"{d["word"]}"'
    return d
df = pd.DataFrame([group_to_dict_with_quoted_word(g) for g in result.groups])
print("Chord Lyrics Analysis:")
print(df)
