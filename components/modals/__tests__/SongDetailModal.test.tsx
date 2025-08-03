/**
 * Tests for SongDetailModal component ensuring song data resets when switching songs
 * Author: Razi Berg
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { SongDetailModal } from '../SongDetailModal';
import { Song } from '@/types/song';

jest.mock('@/components/LyricsWithChords', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    LyricsWithChords: ({ lyrics }: { lyrics: string }) => {
      const [initialLyrics] = React.useState(lyrics);
      return <Text>{initialLyrics}</Text>;
    },
  };
});

jest.mock('../SuggestionsSection', () => ({ SuggestionsSection: () => null }));
jest.mock('../SongMetadata', () => ({ SongMetadata: () => null }));
jest.mock('../PreIntroSection', () => ({ PreIntroSection: () => null }));
jest.mock('../ChordDiagramModal', () => ({ ChordDiagramModal: () => null }));
jest.mock('../SongDetailHeader', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    SongDetailHeader: ({ title }: { title: string }) => <Text>{title}</Text>,
  };
});
jest.mock('@/components/ThemedText', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return { ThemedText: ({ children }: any) => <Text>{children}</Text> };
});
jest.mock('@/components/ThemedView', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { ThemedView: ({ children }: any) => <View>{children}</View> };
});

const firstSong: Song = {
  metadata: { title: 'First', artist: 'A' },
  sections: [
    {
      name: 'Verse',
      lines: [{ lyrics: 'First line', chords: [] }],
    },
  ],
};

const secondSong: Song = {
  metadata: { title: 'Second', artist: 'B' },
  sections: [
    {
      name: 'Verse',
      lines: [{ lyrics: 'Second line', chords: [] }],
    },
  ],
};

describe('SongDetailModal', () => {
  it('renders new song without mixing previous content', () => {
    const { rerender } = render(
      <SongDetailModal isVisible={true} onClose={() => {}} song={firstSong} />,
    );

    expect(screen.getByText('First line')).toBeTruthy();

    rerender(
      <SongDetailModal isVisible={true} onClose={() => {}} song={secondSong} />,
    );

    expect(screen.queryByText('First line')).toBeNull();
    expect(screen.getByText('Second line')).toBeTruthy();
  });

  it('reopens correctly after being closed', () => {
    const { rerender } = render(
      <SongDetailModal isVisible={true} onClose={() => {}} song={firstSong} />,
    );

    expect(screen.getByText('First line')).toBeTruthy();

    rerender(
      <SongDetailModal isVisible={false} onClose={() => {}} song={firstSong} />,
    );
    expect(screen.queryByText('First line')).toBeNull();

    rerender(
      <SongDetailModal isVisible={true} onClose={() => {}} song={firstSong} />,
    );
    expect(screen.getByText('First line')).toBeTruthy();
  });
});
