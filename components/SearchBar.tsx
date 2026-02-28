import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { BorderRadius, Colors, FontSize, Spacing } from '../constants/theme';

interface SearchBarProps {
    placeholder?: string;
    value?: string;
    onChangeText?: (text: string) => void;
    onSubmit?: () => void;
}

export default function SearchBar({ placeholder = 'ابحث عن كورس...', value, onChangeText, onSubmit }: SearchBarProps) {
    const [focused, setFocused] = useState(false);

    return (
        <View style={[styles.container, focused && styles.containerFocused]}>
            <Ionicons name="search" size={20} color={focused ? Colors.primary : Colors.textMuted} />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={Colors.textMuted}
                value={value}
                onChangeText={onChangeText}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onSubmitEditing={onSubmit}
                textAlign="right"
            />
            {value ? (
                <TouchableOpacity onPress={() => onChangeText?.('')}>
                    <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
                </TouchableOpacity>
            ) : (
                <TouchableOpacity>
                    <Ionicons name="options" size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.card,
        borderRadius: BorderRadius.xl,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.sm,
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    containerFocused: {
        borderColor: Colors.primary + '50',
        backgroundColor: Colors.cardLight,
    },
    input: {
        flex: 1,
        color: Colors.text,
        fontSize: FontSize.md,
        paddingVertical: 0,
    },
});
