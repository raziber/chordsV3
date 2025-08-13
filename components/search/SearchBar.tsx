// Search bar component for entering search queries
// Author: Razi Berg

import React, { forwardRef } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColor } from '@/hooks/useThemeColor';

// ======================= Constants =======================
const BORDER_RADIUS = 24;
const BORDER_COLOR = '#e0e0e0';
const ICON_SIZE = 20;

// ======================= Types =======================
interface SearchBarProps {
  value: string;
  placeholder: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onSubmitEditing?: () => void;
}

// ======================= Component =======================
export const SearchBar = forwardRef<TextInput, SearchBarProps>(
  (
    {
      value,
      placeholder,
      onChangeText,
      onClear,
      onFocus,
      onBlur,
      onSubmitEditing,
    },
    ref,
  ) => {
    const backgroundColor = useThemeColor({}, 'background');
    const textColor = useThemeColor({}, 'text');
    const placeholderColor = useThemeColor({}, 'tabIconDefault');

    return (
      <View style={[styles.container, { backgroundColor }]}>
        <Ionicons
          name='search'
          size={ICON_SIZE}
          color={placeholderColor}
          style={styles.icon}
        />
        <TextInput
          ref={ref}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={placeholderColor}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          style={[styles.input, { color: textColor }]}
          returnKeyType='search'
          onSubmitEditing={onSubmitEditing}
        />
        {value.length > 0 && (
          <TouchableOpacity onPress={onClear} style={styles.clearButton}>
            <Ionicons
              name='close'
              size={ICON_SIZE - 4}
              color={placeholderColor}
            />
          </TouchableOpacity>
        )}
      </View>
    );
  },
);

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  clearButton: {
    marginLeft: 8,
  },
});
