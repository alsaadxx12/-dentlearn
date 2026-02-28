import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CourseCard from '../components/CourseCard';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { useData } from '../context/DataContext';

export default function FavoritesScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t } = useI18n();
    const { favoriteIds } = useCart();
    const { courses } = useData();

    const favoriteCourses = courses.filter(c => favoriteIds.includes(c.id));

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={[styles.header, { paddingTop: insets.top + 10 }]}>
                <View style={styles.headerRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-forward" size={22} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>❤️ المفضلة</Text>
                    <View style={{ width: 36 }} />
                </View>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {favoriteCourses.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="heart-outline" size={64} color={colors.textMuted} />
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>لا توجد كورسات مفضلة</Text>
                        <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                            اضغط على ❤️ في صفحة الكورس لإضافته للمفضلة
                        </Text>
                        <TouchableOpacity onPress={() => router.back()}>
                            <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.browseBtn}>
                                <Text style={styles.browseBtnText}>تصفح الكورسات</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <Text style={[styles.countText, { color: colors.textMuted }]}>
                            {favoriteCourses.length} كورس مفضل
                        </Text>
                        {favoriteCourses.map(course => (
                            <View key={course.id} style={{ marginBottom: Spacing.md }}>
                                <CourseCard course={course} />
                            </View>
                        ))}
                    </>
                )}
                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingBottom: Spacing.lg, paddingHorizontal: Spacing.xl },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    backBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { color: '#FFF', fontSize: FontSize.xl, fontWeight: '800' },
    content: { padding: Spacing.xl },
    countText: { fontSize: FontSize.sm, fontWeight: '600', marginBottom: Spacing.md },
    emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
    emptyTitle: { fontSize: FontSize.xl, fontWeight: '800', marginTop: 16 },
    emptySub: { fontSize: FontSize.md, textAlign: 'center', lineHeight: 22 },
    browseBtn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: BorderRadius.full, marginTop: 20 },
    browseBtnText: { color: '#FFF', fontSize: FontSize.md, fontWeight: '700' },
});
