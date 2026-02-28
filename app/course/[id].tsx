import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Image,
    Modal,
    PanResponder,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RatingStars from '../../components/RatingStars';
import { useI18n } from '../../constants/i18n';
import { BorderRadius, Shadow, Spacing, useTheme } from '../../constants/theme';
import { useCart } from '../../context/CartContext';
import { useData } from '../../context/DataContext';

const { width } = Dimensions.get('window');

type TabType = 'about' | 'reviews';

export default function CourseDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const { t, lang } = useI18n();
    const { addToCart, isInCart, isPurchased, walletBalance, toggleFavorite, isFavorite } = useCart();
    const { courses } = useData();
    const course = courses.find(c => c.id === (id || ''));
    const [activeTab, setActiveTab] = useState<TabType>('about');

    // Rating modal state
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [userRating, setUserRating] = useState(0);
    const [userComment, setUserComment] = useState('');
    const [showBalanceModal, setShowBalanceModal] = useState(false);
    const [hasRated, setHasRated] = useState(false);

    // Swipe-back gesture
    const translateX = useRef(new Animated.Value(0)).current;
    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gs) => gs.dx > 20 && Math.abs(gs.dy) < 30,
            onPanResponderMove: (_, gs) => { if (gs.dx > 0) translateX.setValue(gs.dx); },
            onPanResponderRelease: (_, gs) => {
                if (gs.dx > width * 0.35) {
                    Animated.timing(translateX, { toValue: width, duration: 200, useNativeDriver: true }).start(() => router.back());
                } else {
                    Animated.spring(translateX, { toValue: 0, friction: 8, useNativeDriver: true }).start();
                }
            },
        })
    ).current;

    if (!course) return (
        <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 12, fontSize: 16 }}>{lang === 'ar' ? 'الكورس غير موجود' : 'Course not found'}</Text>
        </View>
    );

    const displayTitle = lang === 'en' && course.titleEn ? course.titleEn : course.title;
    const displayDesc = lang === 'en' && course.descriptionEn ? course.descriptionEn : course.description;

    const inCart = isInCart(course.id);
    const purchased = isPurchased(course.id);
    const discount = course.originalPrice > 0 ? Math.round((1 - course.price / course.originalPrice) * 100) : 0;
    const videoCount = course.lessons.length;

    const tabs: { key: TabType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
        { key: 'about', label: lang === 'ar' ? 'عن الكورس' : 'About', icon: 'information-circle' },
        { key: 'reviews', label: lang === 'ar' ? 'التقييمات' : 'Reviews', icon: 'star' },
    ];

    // Simulated reviews
    const reviews = [
        { id: '1', name: lang === 'ar' ? 'أحمد محمد' : 'Ahmed Mohammed', rating: 5, comment: lang === 'ar' ? 'كورس ممتاز جداً، المحتوى غني ومفيد' : 'Excellent course, rich and useful content', date: '2024-12-15' },
        { id: '2', name: lang === 'ar' ? 'سارة علي' : 'Sara Ali', rating: 4, comment: lang === 'ar' ? 'شرح واضح ومبسط، أنصح بشدة' : 'Clear and simple explanation, highly recommended', date: '2024-11-20' },
        { id: '3', name: lang === 'ar' ? 'محمد حسن' : 'Mohammed Hassan', rating: 5, comment: lang === 'ar' ? 'أفضل كورس في هذا المجال' : 'Best course in this field', date: '2024-10-10' },
    ];

    const checkBalance = (): boolean => {
        if (walletBalance < course.price) {
            setShowBalanceModal(true);
            return false;
        }
        return true;
    };

    const handleAddToCart = () => {
        if (!checkBalance()) return;
        if (!hasRated) {
            setShowRatingModal(true);
            return;
        }
        if (!inCart) addToCart(course);
    };

    const submitRatingAndAddToCart = () => {
        if (userRating === 0) return;
        if (!checkBalance()) {
            setShowRatingModal(false);
            return;
        }
        setHasRated(true);
        setShowRatingModal(false);
        addToCart(course);
    };

    return (
        <Animated.View style={[styles.container, { backgroundColor: colors.background, transform: [{ translateX }] }]} {...panResponder.panHandlers}>
            <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                {/* Hero Image */}
                <View style={styles.hero}>
                    <Image source={{ uri: course.image }} style={styles.heroImage} resizeMode="cover" />
                    <LinearGradient colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.7)']} locations={[0, 0.4, 1]} style={styles.heroOverlay} />

                    {/* Top bar */}
                    <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
                        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                            <Ionicons name="arrow-forward" size={22} color="#FFF" />
                        </TouchableOpacity>
                        <View style={styles.topActions}>
                            <TouchableOpacity style={styles.topActionBtn}>
                                <Ionicons name="share-social-outline" size={20} color="#FFF" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.topActionBtn} onPress={() => course && toggleFavorite(course.id)}>
                                <Ionicons name={course && isFavorite(course.id) ? "heart" : "heart-outline"} size={20} color={course && isFavorite(course.id) ? "#FF6B6B" : "#FFF"} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Hero bottom badges */}
                    <View style={styles.heroBottom}>
                        {course.hasDiscount && discount > 0 && (
                            <LinearGradient colors={['#FF6B6B', '#FF4757']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.discountBadge}>
                                <Text style={styles.discountText}>{discount}% {lang === 'ar' ? 'خصم' : 'OFF'}</Text>
                            </LinearGradient>
                        )}
                        <View style={styles.heroVideoCount}>
                            <Ionicons name="videocam" size={14} color="#FFF" />
                            <Text style={styles.heroVideoText}>{videoCount} {lang === 'ar' ? 'فيديو' : 'Videos'}</Text>
                        </View>
                    </View>
                </View>

                {/* Content Card */}
                <View style={[styles.contentCard, { backgroundColor: colors.background }]}>
                    {/* Title & Instructor */}
                    <Text style={[styles.title, { color: colors.text }]}>{displayTitle}</Text>
                    <View style={styles.instructorRow}>
                        <View style={[styles.instructorAvatar, { backgroundColor: colors.primary + '20' }]}>
                            <Text style={{ fontSize: 16 }}>{course.instructorAvatar}</Text>
                        </View>
                        <View>
                            <Text style={[styles.instructorName, { color: colors.text }]}>{course.instructor}</Text>
                            <Text style={[styles.instructorLabel, { color: colors.textMuted }]}>{lang === 'ar' ? 'المحاضر' : 'Instructor'}</Text>
                        </View>
                    </View>

                    {/* Quick Stats */}
                    <View style={styles.statsRow}>
                        <View style={[styles.statItem, { backgroundColor: colors.primary + '10' }]}>
                            <Ionicons name="videocam" size={18} color={colors.primary} />
                            <Text style={[styles.statValue, { color: colors.text }]}>{videoCount}</Text>
                            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === 'ar' ? 'فيديو' : 'Videos'}</Text>
                        </View>
                        <View style={[styles.statItem, { backgroundColor: '#FDCB6E20' }]}>
                            <Ionicons name="time" size={18} color="#FDCB6E" />
                            <Text style={[styles.statValue, { color: colors.text }]}>{course.duration || '-'}</Text>
                            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{lang === 'ar' ? 'المدة' : 'Duration'}</Text>
                        </View>
                        <View style={[styles.statItem, { backgroundColor: '#A29BFE20' }]}>
                            <RatingStars rating={course.rating} size={14} />
                            <Text style={[styles.statValue, { color: colors.text }]}>{course.rating || '0'}</Text>
                            <Text style={[styles.statLabel, { color: colors.textMuted }]}>({course.reviewCount})</Text>
                        </View>
                    </View>

                    {/* Note: Rating required */}
                    {!hasRated && !purchased && !inCart && (
                        <View style={[styles.ratingNote, { backgroundColor: '#FFF3CD', borderColor: '#FFEEBA' }]}>
                            <Ionicons name="information-circle" size={18} color="#856404" />
                            <Text style={styles.ratingNoteText}>
                                {lang === 'ar' ? 'يجب تقييم الكورس قبل إضافته للسلة' : 'You must rate this course before adding it to cart'}
                            </Text>
                        </View>
                    )}

                    {/* Tabs */}
                    <View style={[styles.tabBar, { borderColor: colors.border }]}>
                        {tabs.map(tab => {
                            const isActive = activeTab === tab.key;
                            return (
                                <TouchableOpacity
                                    key={tab.key}
                                    style={[styles.tabItem, isActive && { borderBottomColor: colors.primary, borderBottomWidth: 2.5 }]}
                                    onPress={() => setActiveTab(tab.key)}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name={tab.icon} size={16} color={isActive ? colors.primary : colors.textMuted} />
                                    <Text style={[styles.tabText, { color: isActive ? colors.primary : colors.textMuted, fontWeight: isActive ? '700' : '500' }]}>{tab.label}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* About Tab */}
                    {activeTab === 'about' && (
                        <View style={styles.tabContent}>
                            <Text style={[styles.description, { color: colors.textSecondary }]}>{displayDesc}</Text>
                            {course.tags.length > 0 && (
                                <>
                                    <Text style={[styles.sectionTitle, { color: colors.text }]}>{lang === 'ar' ? 'الكلمات المفتاحية' : 'Tags'}</Text>
                                    <View style={styles.tagsRow}>
                                        {course.tags.map((tag: string, i: number) => (
                                            <View key={i} style={[styles.tag, { backgroundColor: colors.primary + '12' }]}>
                                                <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                                            </View>
                                        ))}
                                    </View>
                                </>
                            )}
                        </View>
                    )}

                    {/* Reviews Tab */}
                    {activeTab === 'reviews' && (
                        <View style={styles.tabContent}>
                            {/* Rating Summary */}
                            <View style={[styles.ratingSummary, { backgroundColor: colors.card }]}>
                                <View style={styles.ratingBig}>
                                    <Text style={[styles.ratingBigNum, { color: colors.text }]}>{course.rating || '0'}</Text>
                                    <RatingStars rating={course.rating} size={20} />
                                    <Text style={[styles.ratingCount, { color: colors.textMuted }]}>{course.reviewCount} {lang === 'ar' ? 'تقييم' : 'Reviews'}</Text>
                                </View>
                                <View style={styles.ratingBars}>
                                    {[5, 4, 3, 2, 1].map(star => {
                                        const pct = star === 5 ? 70 : star === 4 ? 20 : star === 3 ? 7 : star === 2 ? 2 : 1;
                                        return (
                                            <View key={star} style={styles.ratingBarRow}>
                                                <Text style={[styles.ratingBarStar, { color: colors.textMuted }]}>{star}</Text>
                                                <Ionicons name="star" size={10} color="#FDCB6E" />
                                                <View style={[styles.ratingBarBg, { backgroundColor: colors.border }]}>
                                                    <View style={[styles.ratingBarFill, { width: `${pct}%`, backgroundColor: '#FDCB6E' }]} />
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            </View>

                            {/* User's rating if submitted */}
                            {hasRated && (
                                <View style={[styles.reviewItem, { backgroundColor: '#E8F5E9', borderColor: '#C8E6C9' }]}>
                                    <View style={styles.reviewHeader}>
                                        <View style={[styles.reviewAvatar, { backgroundColor: '#4CAF50' + '30' }]}>
                                            <Ionicons name="person" size={14} color="#4CAF50" />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.reviewName, { color: colors.text }]}>{lang === 'ar' ? 'تقييمك' : 'Your Rating'}</Text>
                                            <RatingStars rating={userRating} size={12} />
                                        </View>
                                        <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                                    </View>
                                    {userComment.length > 0 && (
                                        <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>{userComment}</Text>
                                    )}
                                </View>
                            )}

                            {/* Review List */}
                            {reviews.map(review => (
                                <View key={review.id} style={[styles.reviewItem, { backgroundColor: colors.card, borderColor: colors.border + '30' }]}>
                                    <View style={styles.reviewHeader}>
                                        <View style={[styles.reviewAvatar, { backgroundColor: colors.primary + '20' }]}>
                                            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.primary }}>{review.name[0]}</Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={[styles.reviewName, { color: colors.text }]}>{review.name}</Text>
                                            <RatingStars rating={review.rating} size={12} />
                                        </View>
                                        <Text style={[styles.reviewDate, { color: colors.textMuted }]}>{review.date}</Text>
                                    </View>
                                    <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>{review.comment}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                <View style={{ height: 130 }} />
            </ScrollView>

            {/* Bottom CTA */}
            <LinearGradient colors={[colors.background + '00', colors.background, colors.background]} locations={[0, 0.3, 1]} style={[styles.bottomGradient, { paddingBottom: insets.bottom + 10 }]}>
                <View style={[styles.bottomBar, { backgroundColor: colors.card }]}>
                    <View style={styles.priceSection}>
                        <Text style={[styles.currentPrice, { color: colors.primary }]}>{course.price.toLocaleString()} {lang === 'ar' ? 'د.ع' : 'IQD'}</Text>
                        {course.originalPrice > course.price && (
                            <Text style={[styles.originalPrice, { color: colors.textMuted }]}>{course.originalPrice.toLocaleString()}</Text>
                        )}
                    </View>
                    {purchased ? (
                        <View style={[styles.purchasedBtn, { backgroundColor: '#00B894' }]}>
                            <Ionicons name="checkmark-circle" size={18} color="#FFF" />
                            <Text style={styles.ctaText}>{lang === 'ar' ? 'تم الشراء' : 'Purchased'}</Text>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={handleAddToCart} disabled={inCart} activeOpacity={0.85}>
                            <LinearGradient
                                colors={inCart ? [colors.textMuted, colors.textMuted] : ['#00B894', '#00CEC9']}
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                style={styles.ctaBtn}>
                                <Ionicons name={inCart ? 'checkmark-circle' : 'cart'} size={18} color="#FFF" />
                                <Text style={styles.ctaText}>{inCart ? (lang === 'ar' ? 'في السلة' : 'In Cart') : (lang === 'ar' ? 'أضف للسلة' : 'Add to Cart')}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </View>
            </LinearGradient>

            {/* Rating Modal */}
            <Modal visible={showRatingModal} transparent animationType="fade" onRequestClose={() => setShowRatingModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.ratingModal, { backgroundColor: colors.card }]}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>
                                {lang === 'ar' ? '⭐ قيّم الكورس' : '⭐ Rate this Course'}
                            </Text>
                            <TouchableOpacity onPress={() => setShowRatingModal(false)}>
                                <Ionicons name="close-circle" size={28} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.modalSubtitle, { color: colors.textMuted }]}>
                            {lang === 'ar' ? 'يرجى تقييم الكورس قبل إضافته إلى سلة المشتريات' : 'Please rate this course before adding it to your cart'}
                        </Text>

                        {/* Star Selector */}
                        <View style={styles.starSelector}>
                            {[1, 2, 3, 4, 5].map(star => (
                                <TouchableOpacity key={star} onPress={() => setUserRating(star)} style={styles.starBtn}>
                                    <Ionicons
                                        name={star <= userRating ? 'star' : 'star-outline'}
                                        size={40}
                                        color={star <= userRating ? '#FDCB6E' : colors.border}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>

                        {userRating > 0 && (
                            <Text style={[styles.ratingLabel, { color: colors.primary }]}>
                                {userRating === 1 ? (lang === 'ar' ? 'ضعيف' : 'Poor') :
                                    userRating === 2 ? (lang === 'ar' ? 'مقبول' : 'Fair') :
                                        userRating === 3 ? (lang === 'ar' ? 'جيد' : 'Good') :
                                            userRating === 4 ? (lang === 'ar' ? 'جيد جداً' : 'Very Good') :
                                                (lang === 'ar' ? 'ممتاز' : 'Excellent')}
                            </Text>
                        )}

                        {/* Optional Comment */}
                        <TextInput
                            style={[styles.commentInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                            placeholder={lang === 'ar' ? 'أضف تعليقاً (اختياري)...' : 'Add a comment (optional)...'}
                            placeholderTextColor={colors.textMuted}
                            value={userComment}
                            onChangeText={setUserComment}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                            textAlign={lang === 'ar' ? 'right' : 'left'}
                        />

                        {/* Submit Button */}
                        <TouchableOpacity
                            onPress={submitRatingAndAddToCart}
                            disabled={userRating === 0}
                            activeOpacity={0.85}
                            style={{ opacity: userRating === 0 ? 0.5 : 1 }}
                        >
                            <LinearGradient
                                colors={userRating === 0 ? [colors.textMuted, colors.textMuted] : ['#00B894', '#00CEC9']}
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                style={styles.submitRatingBtn}>
                                <Ionicons name="star" size={18} color="#FFF" />
                                <Text style={styles.submitRatingText}>
                                    {lang === 'ar' ? 'تقييم وإضافة للسلة' : 'Rate & Add to Cart'}
                                </Text>
                                <Ionicons name="cart" size={18} color="#FFF" />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Insufficient Balance Modal */}
            <Modal visible={showBalanceModal} transparent animationType="fade" onRequestClose={() => setShowBalanceModal(false)}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.ratingModal, { backgroundColor: colors.card }]}>
                        <View style={{ alignItems: 'center', marginBottom: 20 }}>
                            <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: '#FF6B6B15', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                                <Ionicons name="wallet-outline" size={36} color="#FF6B6B" />
                            </View>
                            <Text style={[styles.modalTitle, { color: colors.text, textAlign: 'center', marginBottom: 12 }]}>
                                {lang === 'ar' ? 'رصيد غير كافٍ' : 'Insufficient Balance'}
                            </Text>
                            <Text style={[styles.modalSubtitle, { color: colors.textMuted, textAlign: 'center', marginBottom: 4 }]}>
                                {lang === 'ar'
                                    ? 'لا تملك رصيد كافي لشراء هذا الكورس. يرجى شحن حسابك أولاً.'
                                    : 'You do not have enough balance to purchase this course. Please recharge your account first.'}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: colors.primary + '10' }}>
                                <Ionicons name="wallet" size={18} color={colors.primary} />
                                <Text style={{ color: colors.primary, fontSize: 15, fontWeight: '700' }}>
                                    {lang === 'ar' ? `رصيدك الحالي: ${walletBalance.toLocaleString()} د.ع` : `Balance: ${walletBalance.toLocaleString()} IQD`}
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={() => setShowBalanceModal(false)}>
                            <LinearGradient
                                colors={['#FF6B6B', '#EE5A24']}
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                style={styles.submitRatingBtn}>
                                <Ionicons name="checkmark-circle" size={18} color="#FFF" />
                                <Text style={styles.submitRatingText}>
                                    {lang === 'ar' ? 'حسناً' : 'OK'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    // Hero
    hero: { height: 300, position: 'relative' },
    heroImage: { width: '100%', height: '100%' },
    heroOverlay: { ...StyleSheet.absoluteFillObject },
    topBar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg },
    backBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', ...Platform.select({ web: { backdropFilter: 'blur(10px)' } as any, default: {} }) },
    topActions: { flexDirection: 'row', gap: 8 },
    topActionBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center' },
    heroBottom: { position: 'absolute', bottom: 20, left: Spacing.lg, right: Spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 10 },
    discountBadge: { borderRadius: BorderRadius.full, paddingHorizontal: 14, paddingVertical: 5 },
    discountText: { color: '#FFF', fontSize: 13, fontWeight: '800' },
    heroVideoCount: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: BorderRadius.full, paddingHorizontal: 12, paddingVertical: 5 },
    heroVideoText: { color: '#FFF', fontSize: 12, fontWeight: '600' },

    // Content card
    contentCard: { marginTop: -24, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl + 4 },
    title: { fontSize: 22, fontWeight: '800', lineHeight: 30, marginBottom: Spacing.md },
    instructorRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: Spacing.lg },
    instructorAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    instructorName: { fontSize: 15, fontWeight: '700' },
    instructorLabel: { fontSize: 12, marginTop: 1 },

    // Stats
    statsRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing.md },
    statItem: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 16, gap: 4 },
    statValue: { fontSize: 15, fontWeight: '800' },
    statLabel: { fontSize: 11 },

    // Rating note
    ratingNote: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, marginBottom: Spacing.md },
    ratingNoteText: { fontSize: 13, fontWeight: '600', color: '#856404', flex: 1 },

    // Tabs
    tabBar: { flexDirection: 'row', borderBottomWidth: 1, marginBottom: 0 },
    tabItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 14, borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
    tabText: { fontSize: 13 },

    // Tab content
    tabContent: { paddingTop: Spacing.lg },
    sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: Spacing.sm, marginTop: Spacing.md },
    description: { fontSize: 15, lineHeight: 26, marginBottom: Spacing.md },
    tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    tag: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: BorderRadius.full },
    tagText: { fontSize: 13, fontWeight: '600' },

    // Reviews tab
    ratingSummary: { flexDirection: 'row', padding: Spacing.lg, borderRadius: 20, marginBottom: Spacing.lg, gap: 20 },
    ratingBig: { alignItems: 'center', gap: 6 },
    ratingBigNum: { fontSize: 36, fontWeight: '900' },
    ratingCount: { fontSize: 12 },
    ratingBars: { flex: 1, justifyContent: 'center', gap: 5 },
    ratingBarRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    ratingBarStar: { fontSize: 11, width: 12, textAlign: 'center', fontWeight: '600' },
    ratingBarBg: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
    ratingBarFill: { height: '100%', borderRadius: 3 },
    reviewItem: { padding: Spacing.lg, borderRadius: 16, marginBottom: 12, borderWidth: 1 },
    reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    reviewAvatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    reviewName: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
    reviewDate: { fontSize: 11 },
    reviewComment: { fontSize: 14, lineHeight: 22 },

    // Bottom CTA
    bottomGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: Spacing.lg, paddingTop: 30 },
    bottomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: 14, borderRadius: 20, ...Shadow.lg },
    priceSection: {},
    currentPrice: { fontSize: 20, fontWeight: '900' },
    originalPrice: { fontSize: 13, textDecorationLine: 'line-through', marginTop: 1 },
    purchasedBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 },
    ctaBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 14 },
    ctaText: { color: '#FFF', fontSize: 15, fontWeight: '700' },

    // Rating Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 24 },
    ratingModal: { width: '100%', maxWidth: 400, borderRadius: 24, padding: 24, ...Shadow.lg },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    modalTitle: { fontSize: 20, fontWeight: '800' },
    modalSubtitle: { fontSize: 13, lineHeight: 20, marginBottom: 20 },
    starSelector: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 8 },
    starBtn: { padding: 4 },
    ratingLabel: { textAlign: 'center', fontSize: 16, fontWeight: '700', marginBottom: 16 },
    commentInput: { borderWidth: 1, borderRadius: 14, padding: 14, fontSize: 14, minHeight: 80, marginBottom: 16 },
    submitRatingBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 15, borderRadius: 14 },
    submitRatingText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
