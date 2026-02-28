import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CourseCard from '../components/CourseCard';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../constants/theme';
import { useData } from '../context/DataContext';

export default function SearchScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t, isRTL } = useI18n();
    const { courses } = useData();
    const [query, setQuery] = useState('');

    const results = query.trim()
        ? courses.filter(c =>
            c.title.includes(query) || c.titleEn.toLowerCase().includes(query.toLowerCase()) ||
            c.instructor.includes(query) || c.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        )
        : [];

    const recentSearches = ['تقويم الأسنان', 'زراعة', 'تبييض', 'جراحة الفم', 'علاج الجذور'];

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Search Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.backgroundLight }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-forward" size={22} color={colors.text} />
                </TouchableOpacity>
                <View style={[styles.searchInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Ionicons name="search" size={18} color={colors.textMuted} />
                    <TextInput
                        style={[styles.input, { color: colors.text, textAlign: isRTL ? 'right' : 'left' }]}
                        placeholder={t('searchCourses')}
                        placeholderTextColor={colors.textMuted}
                        value={query}
                        onChangeText={setQuery}
                        autoFocus
                    />
                    {query ? (
                        <TouchableOpacity onPress={() => setQuery('')}>
                            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                        </TouchableOpacity>
                    ) : null}
                </View>
            </View>

            {query.trim() === '' ? (
                <View style={styles.recentSection}>
                    <Text style={[styles.recentTitle, { color: colors.text }]}>{t('recentSearches')}</Text>
                    {recentSearches.map((s, i) => (
                        <TouchableOpacity key={i} style={[styles.recentItem, { borderBottomColor: colors.border }]} onPress={() => setQuery(s)}>
                            <Ionicons name="time-outline" size={18} color={colors.textMuted} />
                            <Text style={[styles.recentText, { color: colors.textSecondary }]}>{s}</Text>
                            <Ionicons name="arrow-back-outline" size={16} color={colors.textMuted} />
                        </TouchableOpacity>
                    ))}
                </View>
            ) : results.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="search-outline" size={60} color={colors.textMuted} />
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('noResults')}</Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>{t('tryDifferent')}</Text>
                </View>
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.resultsList}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => <CourseCard course={item} variant="vertical" />}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md, gap: Spacing.sm,
    },
    backBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    searchInput: {
        flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, borderRadius: BorderRadius.xl, borderWidth: 1,
    },
    input: { flex: 1, fontSize: FontSize.md, paddingVertical: 2 },
    recentSection: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
    recentTitle: { fontSize: FontSize.xl, fontWeight: '800', marginBottom: Spacing.lg },
    recentItem: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
        paddingVertical: Spacing.md, borderBottomWidth: 1,
    },
    recentText: { flex: 1, fontSize: FontSize.md },
    resultsList: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: 100 },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
    emptyTitle: { fontSize: FontSize.xl, fontWeight: '700', marginTop: Spacing.lg },
    emptySubtitle: { fontSize: FontSize.md, marginTop: Spacing.sm },
});
