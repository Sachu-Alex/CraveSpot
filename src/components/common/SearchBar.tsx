import React, { useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  TextStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Shadow, FontSize, Animation } from '../../constants/theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onFocus,
  onBlur,
  placeholder = 'What do you feel like eating?',
  autoFocus = false,
}: SearchBarProps) {
  const inputRef = useRef<TextInput>(null);
  const scale = useRef(new Animated.Value(1)).current;
  const [isFocused, setIsFocused] = useState(false);

  function handleFocus() {
    setIsFocused(true);
    Animated.spring(scale, {
      toValue: 1.02,
      useNativeDriver: true,
      ...{ damping: 15, stiffness: 300 },
    }).start();
    onFocus?.();
  }

  function handleBlur() {
    setIsFocused(false);
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      ...{ damping: 15, stiffness: 300 },
    }).start();
    onBlur?.();
  }

  return (
    <Animated.View
      style={[
        styles.container,
        isFocused && styles.focused,
        { transform: [{ scale }] },
      ]}
    >
      <Ionicons
        name="search"
        size={20}
        color={isFocused ? Colors.primary : Colors.textMuted}
        style={styles.icon}
      />
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={() => onSubmit(value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        returnKeyType="search"
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Search for dishes"
        accessibilityHint="Type a dish name and press search"
      />
      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => onChangeText('')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Clear search"
          accessibilityRole="button"
        >
          <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      )}
      {value.length > 0 && (
        <TouchableOpacity
          style={styles.searchBtn}
          onPress={() => onSubmit(value)}
          accessibilityLabel="Search"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-forward" size={16} color={Colors.white} />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    ...Shadow.md,
    borderWidth: 2,
    borderColor: Colors.transparent,
  },
  focused: {
    borderColor: Colors.primary,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
    paddingVertical: 0,
  },
  searchBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
});
