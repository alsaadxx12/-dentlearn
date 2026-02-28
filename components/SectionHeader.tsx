import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useI18n } from '../constants/i18n';
import { FontSize, Spacing, useTheme } from '../constants/theme';

interface Props {
    title: string;
    icon?: string;
    onSeeAll?: () => void;
}

export default function SectionHeader({ title, icon, onSeeAll }: Props) {
    const { colors } = useTheme();
    const { t } = useI18n();

    return (
        <View style={styles.container}>
            <View style={styles.leftSection}>
                {icon && <Ionicons name={icon as any} size={20} color={colors.primary} />}
                <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            </View>
            {onSeeAll && (
                <TouchableOpacity onPress={onSeeAll} style={styles.seeAll}>
                    <Text style={[styles.seeAllText, { color: colors.primary }]}>{t('seeAll')}</Text>
                    <Ionicons name="chevron-back" size={14} color={colors.primary} />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, marginTop: Spacing.xxl, marginBottom: Spacing.lg },
    leftSection: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    title: { fontSize: FontSize.xl, fontWeight: '800' },
    seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    seeAllText: { fontSize: FontSize.sm, fontWeight: '600' },
});
