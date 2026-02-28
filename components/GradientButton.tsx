import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextStyle, TouchableOpacity, ViewStyle } from 'react-native';
import { BorderRadius, Colors, FontSize, Spacing } from '../constants/theme';

interface GradientButtonProps {
    title: string;
    onPress: () => void;
    gradient?: readonly [string, string];
    icon?: keyof typeof Ionicons.glyphMap;
    loading?: boolean;
    disabled?: boolean;
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export default function GradientButton({
    title,
    onPress,
    gradient = Colors.gradientPrimary,
    icon,
    loading = false,
    disabled = false,
    size = 'md',
    fullWidth = false,
    style,
    textStyle,
}: GradientButtonProps) {
    const sizeStyles = {
        sm: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg, fontSize: FontSize.sm },
        md: { paddingVertical: Spacing.md + 2, paddingHorizontal: Spacing.xxl, fontSize: FontSize.md },
        lg: { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xxxl, fontSize: FontSize.lg },
    };

    return (
        <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPress}
            disabled={disabled || loading}
            style={[fullWidth && { width: '100%' }, style]}
        >
            <LinearGradient
                colors={(disabled ? [Colors.textMuted, Colors.textMuted] : gradient) as readonly [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                    styles.button,
                    {
                        paddingVertical: sizeStyles[size].paddingVertical,
                        paddingHorizontal: sizeStyles[size].paddingHorizontal,
                    },
                    disabled && styles.disabled,
                ]}
            >
                {loading ? (
                    <ActivityIndicator color="#FFF" size="small" />
                ) : (
                    <>
                        {icon && <Ionicons name={icon} size={sizeStyles[size].fontSize + 2} color="#FFF" style={{ marginRight: Spacing.sm }} />}
                        <Text style={[styles.text, { fontSize: sizeStyles[size].fontSize }, textStyle]}>{title}</Text>
                    </>
                )}
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BorderRadius.xl,
    },
    text: {
        color: '#FFF',
        fontWeight: '700',
    },
    disabled: {
        opacity: 0.5,
    },
});
