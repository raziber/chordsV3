/**
 * Tests pre-intro toggle behavior in SongDetailModal
 * Author: Razi Berg
 */

import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SongDetailModal } from '../SongDetailModal';
import { Song } from '@/types/song';

jest.mock('../SuggestionsSection', () => ({ SuggestionsSection: () => null }));
jest.mock('../SongMetadata', () => ({ SongMetadata: () => null }));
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
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return { Ionicons: ({ name }: { name: string }) => <Text>{name}</Text> };
});

const song: Song = {
  metadata: { title: 'Test', artist: 'Artist' },
  preIntro: 'Intro riff',
  sections: [],
};

describe('SongDetailModal Pre-Intro', () => {
  it('expands and collapses pre-intro', () => {
    render(
      <SongDetailModal isVisible={true} onClose={() => {}} song={song} />,
    );

    expect(screen.queryByText('Intro riff')).toBeNull();
    fireEvent(screen.getByText('More Info'), 'pressIn');
    expect(screen.getByText('Intro riff')).toBeTruthy();
    fireEvent(screen.getByText('More Info'), 'pressIn');
    expect(screen.queryByText('Intro riff')).toBeNull();
  });
});
