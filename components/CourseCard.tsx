import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Shadow, Spacing, useTheme } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { Course } from '../data/courses';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.xl * 2 - Spacing.md) / 2;
const FULL_WIDTH = width - Spacing.xl * 2;

interface Props {
    course: Course;
    variant?: 'grid' | 'vertical' | 'full';
}

function CourseCard({ course, variant = 'full' }: Props) {
    const router = useRouter();
    const { colors } = useTheme();
    const { t, lang } = useI18n();
    const { isPurchased } = useCart();
    const displayTitle = lang === 'en' && course.titleEn ? course.titleEn : course.title;
    const owned = isPurchased(course.id);

    const discount = Math.round((1 - course.price / course.originalPrice) * 100);

    // Purchased badge component
    const PurchasedBadge = () => owned ? (
        <View style={styles.purchasedBadge}>
            <Ionicons name="checkmark-circle" size={12} color="#FFF" />
            <Text style={styles.purchasedText}>{lang === 'ar' ? 'لقد حصلت عليه' : 'Owned'}</Text>
        </View>
    ) : null;

    if (variant === 'vertical') {
        return (
            <TouchableOpacity
                style={[styles.verticalCard, { backgroundColor: colors.card }]}
                activeOpacity={0.85}
                onPress={() => router.push(`/course/${course.id}` as any)}
            >
                <Image source={{ uri: course.image }} style={styles.verticalImage} resizeMode="cover" fadeDuration={0} />
                <PurchasedBadge />
                <View style={styles.verticalInfo}>
                    <Text style={[styles.verticalTitle, { color: colors.text }]} numberOfLines={2}>{displayTitle}</Text>
                    <Text style={[styles.verticalInstructor, { color: colors.textMuted }]}>{course.instructorAvatar} {course.instructor}</Text>
                    <View style={styles.verticalBottom}>
                        <View style={styles.ratingRow}>
                            <Ionicons name="star" size={12} color="#FDCB6E" />
                            <Text style={[styles.ratingText, { color: colors.text }]}>{course.rating}</Text>
                        </View>
                        <View style={styles.priceRow}>
                            <Text style={[styles.price, { color: colors.primary }]}>{course.price.toLocaleString()} د.ع</Text>
                            <Text style={[styles.oldPrice, { color: colors.textMuted }]}>{course.originalPrice.toLocaleString()}</Text>
                        </View>
                    </View>
                </View>
                {course.hasDiscount && (
                    <View style={[styles.discountBadge, { backgroundColor: colors.secondary }]}>
                        <Text style={styles.discountText}>{discount}%</Text>
                    </View>
                )}
            </TouchableOpacity>
        );
    }

    // Full-width card — horizontal layout with large image
    if (variant === 'full') {
        return (
            <TouchableOpacity
                style={[styles.fullCard, { backgroundColor: colors.card }]}
                activeOpacity={0.85}
                onPress={() => router.push(`/course/${course.id}` as any)}
            >
                <View style={styles.fullImageWrap}>
                    <Image source={{ uri: course.image }} style={styles.fullImage} resizeMode="cover" fadeDuration={0} />
                    {course.hasDiscount && (
                        <LinearGradient
                            colors={['#FF6B6B', '#FF4757']}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                            style={styles.fullDiscount}
                        >
                            <Text style={styles.fullDiscountText}>خصم {discount}%</Text>
                        </LinearGradient>
                    )}
                    {course.isFeatured && (
                        <View style={styles.fullFeatured}>
                            <Text style={{ fontSize: 11 }}>⭐</Text>
                        </View>
                    )}
                    <PurchasedBadge />
                </View>
                <View style={styles.fullInfo}>
                    <Text style={[styles.fullTitle, { color: colors.text }]} numberOfLines={2}>{displayTitle}</Text>
                    <View style={styles.fullInstructorRow}>
                        <Text style={{ fontSize: 14 }}>{course.instructorAvatar}</Text>
                        <Text style={[styles.fullInstructor, { color: colors.textMuted }]}>{course.instructor}</Text>
                    </View>
                    <View style={styles.fullStatsRow}>
                        <View style={styles.fullStat}>
                            <Ionicons name="star" size={13} color="#FDCB6E" />
                            <Text style={[styles.fullStatText, { color: colors.text }]}>{course.rating}</Text>
                            <Text style={[styles.fullStatSub, { color: colors.textMuted }]}>({course.reviewCount})</Text>
                        </View>
                        <View style={[styles.fullStatDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.fullStat}>
                            <Ionicons name="people-outline" size={13} color={colors.textMuted} />
                            <Text style={[styles.fullStatText, { color: colors.textMuted }]}>{course.studentsCount?.toLocaleString()}</Text>
                        </View>
                        <View style={[styles.fullStatDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.fullStat}>
                            <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                            <Text style={[styles.fullStatText, { color: colors.textMuted }]}>{course.duration}</Text>
                        </View>
                    </View>
                    <View style={styles.fullPriceRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.fullPrice, { color: colors.primary }]}>{course.price.toLocaleString()} د.ع</Text>
                            {course.originalPrice > course.price && (
                                <Text style={[styles.fullOldPrice, { color: colors.textMuted }]}>{course.originalPrice.toLocaleString()} د.ع</Text>
                            )}
                        </View>
                        <View style={[styles.fullLevelBadge, { backgroundColor: colors.primary + '12' }]}>
                            <Text style={[styles.fullLevelText, { color: colors.primary }]}>{course.level}</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    // Grid card - square image on top, info below
    return (
        <TouchableOpacity
            style={[styles.gridCard, { backgroundColor: colors.card }]}
            activeOpacity={0.85}
            onPress={() => router.push(`/course/${course.id}` as any)}
        >
            <View style={styles.imageContainer}>
                <Image source={{ uri: course.image }} style={styles.gridImage} resizeMode="cover" fadeDuration={0} />
                {course.hasDiscount && (
                    <View style={[styles.gridDiscountBadge, { backgroundColor: colors.secondary }]}>
                        <Text style={styles.discountText}>{discount}%</Text>
                    </View>
                )}
                {course.isFeatured && (
                    <View style={[styles.featuredBadge, { backgroundColor: colors.primary }]}>
                        <Text style={styles.featuredText}>⭐</Text>
                    </View>
                )}
                <PurchasedBadge />
            </View>
            <View style={styles.gridInfo}>
                <Text style={[styles.gridTitle, { color: colors.text }]} numberOfLines={2}>{displayTitle}</Text>
                <View style={styles.gridMeta}>
                    <View style={styles.ratingRow}>
                        <Ionicons name="star" size={11} color="#FDCB6E" />
                        <Text style={[styles.gridRating, { color: colors.textSecondary }]}>{course.rating}</Text>
                        <Text style={[styles.gridReviews, { color: colors.textMuted }]}>({course.reviewCount})</Text>
                    </View>
                </View>
                <View style={styles.gridPriceRow}>
                    <Text style={[styles.gridPrice, { color: colors.primary }]}>{course.price.toLocaleString()} د.ع</Text>
                    {course.originalPrice > course.price && (
                        <Text style={[styles.gridOldPrice, { color: colors.textMuted }]}>{course.originalPrice.toLocaleString()}</Text>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
}

export default React.memo(CourseCard);

const styles = StyleSheet.create({
    // Full-width card
    fullCard: {
        width: '100%',
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.06)',
        ...Shadow.md,
    },
    fullImageWrap: { position: 'relative', overflow: 'hidden' },
    fullImage: {
        width: '100%',
        height: 180,
        backgroundColor: '#f0f0f0',
    },
    fullDiscount: {
        position: 'absolute', top: Spacing.md, left: Spacing.md,
        borderRadius: BorderRadius.full, paddingHorizontal: 12, paddingVertical: 4,
    },
    fullDiscountText: { color: '#FFF', fontSize: FontSize.xs, fontWeight: '800' },
    fullFeatured: {
        position: 'absolute', top: Spacing.md, right: Spacing.md,
        backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: BorderRadius.full,
        width: 28, height: 28, justifyContent: 'center', alignItems: 'center',
    },
    fullInfo: { padding: Spacing.lg },
    fullTitle: { fontSize: FontSize.lg, fontWeight: '800', lineHeight: 24, marginBottom: Spacing.sm },
    fullInstructorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.md },
    fullInstructor: { fontSize: FontSize.sm, fontWeight: '500' },
    fullStatsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
    fullStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    fullStatText: { fontSize: FontSize.sm, fontWeight: '600' },
    fullStatSub: { fontSize: FontSize.xs },
    fullStatDivider: { width: 1, height: 14 },
    fullPriceRow: { flexDirection: 'row', alignItems: 'center' },
    fullPrice: { fontSize: FontSize.xl, fontWeight: '900' },
    fullOldPrice: { fontSize: FontSize.sm, textDecorationLine: 'line-through', marginTop: 2 },
    fullLevelBadge: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 1, borderRadius: BorderRadius.full },
    fullLevelText: { fontSize: FontSize.xs, fontWeight: '700' },

    // Grid card - square style
    gridCard: {
        width: CARD_WIDTH,
        height: CARD_WIDTH + 100,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginBottom: Spacing.md,
        ...Shadow.sm,
    },
    imageContainer: { position: 'relative', overflow: 'hidden' },
    gridImage: {
        width: '100%',
        height: CARD_WIDTH,
        backgroundColor: '#f0f0f0',
    },
    gridDiscountBadge: {
        position: 'absolute', top: Spacing.sm, left: Spacing.sm,
        borderRadius: BorderRadius.full, paddingHorizontal: 8, paddingVertical: 3,
    },
    featuredBadge: {
        position: 'absolute', top: Spacing.sm, right: Spacing.sm,
        borderRadius: BorderRadius.full, width: 26, height: 26,
        justifyContent: 'center', alignItems: 'center',
    },
    featuredText: { fontSize: 12 },
    gridInfo: { padding: Spacing.md, flex: 1, justifyContent: 'space-between' },
    gridTitle: { fontSize: FontSize.sm, fontWeight: '700', marginBottom: Spacing.xs, lineHeight: 18, height: 36 },
    gridMeta: { marginBottom: Spacing.xs },
    gridRating: { fontSize: FontSize.xs, fontWeight: '600' },
    gridReviews: { fontSize: FontSize.xs - 1 },
    gridPriceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
    gridPrice: { fontSize: FontSize.md, fontWeight: '800' },
    gridOldPrice: { fontSize: FontSize.xs, textDecorationLine: 'line-through' },

    // Vertical card (list style)
    verticalCard: {
        flexDirection: 'row', borderRadius: BorderRadius.lg, marginBottom: Spacing.md,
        overflow: 'hidden', ...Shadow.sm, position: 'relative',
    },
    verticalImage: { width: 100, height: 100, backgroundColor: '#f0f0f0' },
    verticalInfo: { flex: 1, padding: Spacing.md, justifyContent: 'center' },
    verticalTitle: { fontSize: FontSize.md, fontWeight: '700', marginBottom: 3, lineHeight: 20 },
    verticalInstructor: { fontSize: FontSize.xs, marginBottom: Spacing.sm },
    verticalBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    ratingText: { fontSize: FontSize.sm, fontWeight: '700' },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
    price: { fontSize: FontSize.md, fontWeight: '800' },
    oldPrice: { fontSize: FontSize.xs, textDecorationLine: 'line-through' },
    discountBadge: {
        position: 'absolute', top: Spacing.sm, left: Spacing.sm,
        borderRadius: BorderRadius.full, paddingHorizontal: 8, paddingVertical: 2,
    },
    discountText: { color: '#FFF', fontSize: FontSize.xs, fontWeight: '700' },

    // Purchased badge
    purchasedBadge: {
        position: 'absolute', bottom: Spacing.sm, left: Spacing.sm,
        backgroundColor: '#00B894', borderRadius: BorderRadius.full,
        paddingHorizontal: 10, paddingVertical: 4,
        flexDirection: 'row', alignItems: 'center', gap: 4,
    },
    purchasedText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
});
