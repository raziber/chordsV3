/**
 * Tests for GroupVisualizationComponent layout behavior
 * Author: Razi Berg
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import renderer, { act } from 'react-test-renderer';
import { GroupVisualizationComponent } from '../GroupVisualizationComponent';

test('word width uses measured width without minimum', () => {
  const groups = [
    {
      id: 1,
      type: 'word only' as const,
      wordWidth: 5,
      wordText: 'a',
      isWordVisible: true,
      start: 0,
      end: 1,
    },
  ];

  let component: renderer.ReactTestRenderer;
  act(() => {
    component = renderer.create(
      <GroupVisualizationComponent processedGroups={groups} showDebug={false} />
    );
  });

  act(() => {
    component.root.findByType(View).props.onLayout({
      nativeEvent: { layout: { width: 100 } },
    });
  });

  const wordText = component.root.findByProps({ children: 'a' });
  const blueBox = wordText.parent;
  const width = StyleSheet.flatten(blueBox.props.style).width;
  expect(width).toBe(5);
});

test('chord spacing unaffected by lyric scale', () => {
  const groups = [
    {
      id: 1,
      type: 'chord only' as const,
      wordWidth: 40,
      isWordVisible: false,
      start: 0,
      end: 0,
      chords: ['C'],
      chordInfo: { width: 40, centerOffset: 20 },
    },
    {
      id: 2,
      type: 'chord only' as const,
      wordWidth: 40,
      isWordVisible: false,
      start: 1,
      end: 1,
      chords: ['G'],
      chordInfo: { width: 40, centerOffset: 20 },
    },
  ];

  const renderWithScale = (scale: number) => {
    let component: renderer.ReactTestRenderer;
    act(() => {
      component = renderer.create(
        <GroupVisualizationComponent
          processedGroups={groups}
          showDebug={false}
          scale={scale}
          chordScale={1}
        />
      );
    });

    act(() => {
      component.root.findByType(View).props.onLayout({
        nativeEvent: { layout: { width: 200 } },
      });
    });

    const cText = component.root.findByProps({ children: 'C' });
    const gText = component.root.findByProps({ children: 'G' });
    const cLeft = cText.parent.props.style.left;
    const gLeft = gText.parent.props.style.left;
    return { cLeft, gLeft };
  };

  const pos1 = renderWithScale(1);
  const pos2 = renderWithScale(2);

  expect(pos2.cLeft).toBe(pos1.cLeft);
  expect(pos2.gLeft - pos2.cLeft).toBe(pos1.gLeft - pos1.cLeft);
});
