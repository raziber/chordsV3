/**
 * ChordDiagram Component Tests
 *
 * Author: Razi Berg
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { ChordDiagram } from '../ChordDiagram';

describe('ChordDiagram', () => {
  it('renders open and muted strings', () => {
    const { getByText } = render(
      <ChordDiagram
        name='C'
        frets={[-1, 3, 2, 0, 1, 0]}
        fingers={[null, 3, 2, null, 1, null]}
      />,
    );
    expect(getByText('C')).toBeTruthy();
    expect(getByText('x')).toBeTruthy();
  });

  it('shows base fret for barre chord', () => {
    const { getByText } = render(
      <ChordDiagram
        name='Bm'
        frets={[-1, 2, 4, 4, 3, 2]}
        fingers={[null, 1, 3, 4, 2, 1]}
        barre={{ fret: 2, start: 1, end: 5, finger: 1 }}
      />,
    );
    expect(getByText('Bm')).toBeTruthy();
    expect(getByText('2fr')).toBeTruthy();
  });
});

