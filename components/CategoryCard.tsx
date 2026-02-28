import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Shadow, Spacing, useTheme } from '../constants/theme';
import { Category } from '../data/courses';

interface Props {
    category: Category;
    onPress?: () => void;
    compact?: boolean;
}

function CategoryCard({ category, onPress, compact }: Props) {
    const { colors } = useTheme();
    const { lang } = useI18n();
    const imageUri = category.image || `https://picsum.photos/seed/cat${category.id}/200/200`;

    if (compact) {
        return (
            <TouchableOpacity style={[styles.compactCard, { backgroundColor: colors.card }]} onPress={onPress} activeOpacity={0.85}>
                <Image source={{ uri: imageUri }} style={styles.compactImage} fadeDuration={0} />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.overlay} />
                <View style={styles.compactInfo}>
                    <Text style={styles.compactName} numberOfLines={1}>{lang === 'ar' ? category.name : category.nameEn}</Text>
                </View>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity style={[styles.card, { backgroundColor: colors.card }]} onPress={onPress} activeOpacity={0.85}>
            <Image source={{ uri: imageUri }} style={styles.image} fadeDuration={0} />
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.overlay} />
            <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>{lang === 'ar' ? category.name : category.nameEn}</Text>
                <Text style={styles.count}>{category.courseCount} 📚</Text>
            </View>
        </TouchableOpacity>
    );
}

export default React.memo(CategoryCard);

const styles = StyleSheet.create({
    card: {
        width: 120, height: 140, marginRight: Spacing.md,
        borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadow.sm,
    },
    image: { width: '100%', height: '100%', position: 'absolute' },
    overlay: { ...StyleSheet.absoluteFillObject },
    info: { flex: 1, justifyContent: 'flex-end', padding: Spacing.md },
    name: { color: '#FFF', fontSize: FontSize.sm, fontWeight: '700', lineHeight: 18 },
    count: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.xs, marginTop: 2 },

    // Compact styles for sticky bar
    compactCard: {
        width: 100, height: 65, marginRight: Spacing.sm,
        borderRadius: BorderRadius.md, overflow: 'hidden', ...Shadow.sm,
    },
    compactImage: { width: '100%', height: '100%', position: 'absolute' },
    compactInfo: { flex: 1, justifyContent: 'flex-end', padding: 4 },
    compactName: { color: '#FFF', fontSize: 10, fontWeight: '700', lineHeight: 13 },
});
