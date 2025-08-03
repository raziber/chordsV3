/**
 * ExampleSong Component Tests
 *
 * Author: Razi Berg
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import { ExampleSong } from '../ExampleSong';

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, signOut: jest.fn(), isLoading: false }),
}));

describe('ExampleSong', () => {
  it('renders without crashing', () => {
    const { toJSON } = render(<ExampleSong />);
    expect(toJSON()).toBeTruthy();
  });

  it('shows custom title', async () => {
    const { findByText } = render(<ExampleSong title='Preview' />);
    expect(await findByText('Preview')).toBeTruthy();
  });
});
