import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal, NativeScrollEvent, NativeSyntheticEvent,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CategoryCard from '../../components/CategoryCard';
import CourseCard from '../../components/CourseCard';
import SectionHeader from '../../components/SectionHeader';
import { useI18n } from '../../constants/i18n';
import { BorderRadius, FontSize, Shadow, Spacing, useTheme } from '../../constants/theme';
import { useCart } from '../../context/CartContext';
import { useData } from '../../context/DataContext';

const { width } = Dimensions.get('window');

type FilterType = 'popular' | 'bestSelling' | 'discounts' | 'all';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useI18n();
  const { items } = useCart();
  const { courses, categories, ads } = useData();
  const [activeAdIndex, setActiveAdIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showDrawer, setShowDrawer] = useState(false);
  const [stickyCategories, setStickyCategories] = useState(false);
  const [stickyFilters, setStickyFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const adScrollRef = useRef<FlatList>(null);
  const catYRef = useRef(0);
  const filterYRef = useRef(0);
  const topBarHeight = useRef(0);
  const catBarHeight = useRef(52);

  // Animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const adAnim = useRef(new Animated.Value(0)).current;
  const catAnim = useRef(new Animated.Value(0)).current;
  const gridAnim = useRef(new Animated.Value(0)).current;
  const drawerSlide = useRef(new Animated.Value(width * 0.78)).current;
  const drawerOverlay = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.spring(headerAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
      Animated.spring(adAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
      Animated.spring(catAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
      Animated.spring(gridAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
    ]).start();
  }, []);

  // Auto-scroll ads
  useEffect(() => {
    if (ads.length === 0) return;
    const timer = setInterval(() => {
      const next = (activeAdIndex + 1) % ads.length;
      setActiveAdIndex(next);
      adScrollRef.current?.scrollToIndex({ index: next, animated: true });
    }, 4000);
    return () => clearInterval(timer);
  }, [activeAdIndex, ads.length]);

  const openDrawer = () => {
    setShowDrawer(true);
    Animated.parallel([
      Animated.spring(drawerSlide, { toValue: 0, friction: 9, tension: 50, useNativeDriver: true }),
      Animated.timing(drawerOverlay, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  };

  const closeDrawer = () => {
    Animated.parallel([
      Animated.spring(drawerSlide, { toValue: width * 0.78, friction: 9, tension: 50, useNativeDriver: true }),
      Animated.timing(drawerOverlay, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => setShowDrawer(false));
  };

  const filters: { key: FilterType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'all', label: t('all'), icon: 'apps' },
    { key: 'popular', label: t('mostPopular'), icon: 'trending-up' },
    { key: 'bestSelling', label: t('bestSelling'), icon: 'star' },
    { key: 'discounts', label: t('discounts'), icon: 'pricetag' },
  ];

  const getFilteredCourses = () => {
    switch (activeFilter) {
      case 'popular': return courses.filter(c => c.isPopular);
      case 'bestSelling': return courses.filter(c => c.isBestSelling);
      case 'discounts': return courses.filter(c => c.hasDiscount);
      default: return courses;
    }
  };

  const filteredCourses = getFilteredCourses();

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    setStickyCategories(y > catYRef.current);
    setStickyFilters(y > filterYRef.current);
  };

  // Render categories row
  const renderCategories = (compact = false) => (
    <FlatList
      data={categories}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoriesList}
      keyExtractor={item => item.id}
      renderItem={({ item }) => <CategoryCard category={item} onPress={() => { }} compact={compact} />}
    />
  );

  // Render filter chips
  const renderFilters = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
      {filters.map(f => {
        const isActive = activeFilter === f.key;
        return (
          <TouchableOpacity
            key={f.key}
            activeOpacity={0.7}
            onPress={() => setActiveFilter(f.key)}
          >
            {isActive ? (
              <LinearGradient
                colors={['#00B894', '#00CEC9']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.filterChip}
              >
                <Ionicons name={f.icon} size={14} color="#FFF" />
                <Text style={[styles.filterText, { color: '#FFF' }]}>{f.label}</Text>
              </LinearGradient>
            ) : (
              <View style={[styles.filterChip, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}>
                <Ionicons name={f.icon} size={14} color={colors.textMuted} />
                <Text style={[styles.filterText, { color: colors.textSecondary }]}>{f.label}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Bar */}
      <Animated.View
        style={[
          styles.topBar,
          { paddingTop: insets.top + 8, backgroundColor: colors.backgroundLight },
          { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] },
        ]}
        onLayout={(e) => { topBarHeight.current = e.nativeEvent.layout.height; }}
      >
        <TouchableOpacity style={[styles.topIconBtn, { backgroundColor: colors.card }]} onPress={() => { }}>
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
          <View style={[styles.notifDot, { backgroundColor: colors.secondary }]} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.topIconBtn, { backgroundColor: colors.card }]} onPress={() => router.push('/(tabs)/cart' as any)}>
          <Ionicons name="cart-outline" size={20} color={colors.text} />
          {items.length > 0 && (
            <View style={[styles.cartBadge, { backgroundColor: colors.secondary }]}>
              <Text style={styles.cartBadgeText}>{items.length}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.locationBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="location-outline" size={16} color={colors.primary} />
          <Text style={[styles.locationText, { color: colors.text }]} numberOfLines={1}>{t('location')}</Text>
          <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.topIconBtn, { backgroundColor: colors.card }]} onPress={() => router.push('/search' as any)}>
          <Ionicons name="search-outline" size={20} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.topIconBtn, { backgroundColor: colors.card }]} onPress={openDrawer}>
          <Ionicons name="options-outline" size={20} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Combined Sticky Bar - always mounted, toggle visibility to prevent image re-downloads */}
      <View
        style={[
          styles.stickyBar,
          {
            backgroundColor: colors.backgroundLight,
            top: topBarHeight.current,
            opacity: (stickyCategories || stickyFilters) ? 1 : 0,
            pointerEvents: (stickyCategories || stickyFilters) ? 'auto' : 'none',
          },
        ]}
      >
        <View style={{ display: stickyCategories ? 'flex' : 'none' }}>
          {renderCategories(true)}
        </View>
        <View style={{ paddingTop: Spacing.sm, paddingBottom: Spacing.xs, display: stickyFilters ? 'flex' : 'none' }}>
          {renderFilters()}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} onScroll={handleScroll} scrollEventThrottle={16}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1500); }} colors={['#00B894']} tintColor="#00B894" />}
      >
        {/* Ads Banner - Image Based */}
        <Animated.View style={[styles.adSection, { opacity: adAnim, transform: [{ translateY: adAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }]}>
          <FlatList
            ref={adScrollRef}
            data={ads}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={item => item.id}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / (width - 40));
              setActiveAdIndex(index);
            }}
            renderItem={({ item }) => (
              <View style={styles.adCard}>
                <View style={styles.adImageWrap}>
                  <Image source={{ uri: item.image }} style={styles.adImage} resizeMode="cover" fadeDuration={0} />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.adOverlay}
                  >
                    <View style={styles.adContent}>
                      <Text style={styles.adTitle}>{item.title}</Text>
                      <Text style={styles.adSubtitle}>{item.subtitle}</Text>
                    </View>
                  </LinearGradient>
                </View>
              </View>
            )}
          />
          <View style={styles.adDots}>
            {ads.map((_, i) => (
              <View key={i} style={[
                styles.adDot,
                i === activeAdIndex ? styles.adDotActive : {},
                { backgroundColor: i === activeAdIndex ? colors.primary : colors.textMuted + '30' }
              ]} />
            ))}
          </View>
        </Animated.View>

        {/* Specializations - no label, just the row */}
        <Animated.View
          style={{ opacity: catAnim, transform: [{ translateY: catAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }], marginTop: Spacing.lg }}
          onLayout={(e) => { catYRef.current = e.nativeEvent.layout.y; catBarHeight.current = e.nativeEvent.layout.height; }}
        >
          {renderCategories()}
        </Animated.View>

        {/* Popular Courses (horizontal scroll) - no See All */}
        <Animated.View style={{ opacity: catAnim, transform: [{ translateY: catAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
          <SectionHeader title={t('mostPopular')} icon="trending-up" />
          <FlatList
            data={courses.filter(c => c.isPopular)}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={{ width: (width - 60) / 2, marginRight: Spacing.md }}>
                <CourseCard course={item} variant="grid" />
              </View>
            )}
          />
        </Animated.View>

        {/* Filters - no title label, just chips */}
        <Animated.View
          style={[styles.filterSection, { opacity: gridAnim, transform: [{ translateY: gridAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}
          onLayout={(e) => { filterYRef.current = e.nativeEvent.layout.y; }}
        >
          {renderFilters()}
        </Animated.View>

        {/* Single Column Courses with Ads interspersed */}
        <Animated.View style={[styles.coursesList, { opacity: gridAnim }]}>
          {filteredCourses.map((course, index) => (
            <React.Fragment key={course.id}>
              <CourseCard course={course} />
              {/* Show an ad after every 3 courses */}
              {(index + 1) % 3 === 0 && index < filteredCourses.length - 1 && (
                <TouchableOpacity style={styles.inlineAd} activeOpacity={0.9}>
                  <Image
                    source={{ uri: ads[(Math.floor(index / 3)) % ads.length].image }}
                    style={styles.inlineAdImage}
                    fadeDuration={0}
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.65)']}
                    style={styles.inlineAdOverlay}
                  >
                    <Text style={styles.inlineAdTitle}>
                      {ads[(Math.floor(index / 3)) % ads.length].title}
                    </Text>
                    <Text style={styles.inlineAdSub}>
                      {ads[(Math.floor(index / 3)) % ads.length].subtitle}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </React.Fragment>
          ))}
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Side Drawer */}
      <Modal visible={showDrawer} transparent animationType="none" onRequestClose={closeDrawer}>
        <View style={styles.drawerOverlay}>
          <Animated.View style={[styles.drawerClose, { opacity: drawerOverlay }]}>
            <TouchableOpacity style={{ flex: 1 }} onPress={closeDrawer} activeOpacity={1} />
          </Animated.View>
          <Animated.View style={[styles.drawer, { backgroundColor: colors.backgroundLight, transform: [{ translateX: drawerSlide }] }]}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.drawerHeaderBg}>
              <View style={[styles.drawerHeader, { paddingTop: insets.top + 10 }]}>
                <TouchableOpacity style={styles.drawerCloseBtn} onPress={closeDrawer}>
                  <Ionicons name="close" size={22} color="#FFF" />
                </TouchableOpacity>
                <View style={styles.drawerHeaderInfo}>
                  <Ionicons name="medical" size={20} color="#FFF" />
                  <Text style={styles.drawerTitle}>{t('specializations')}</Text>
                </View>
                <Text style={styles.drawerSub}>{categories.length} تخصص متاح</Text>
              </View>
            </LinearGradient>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.drawerItem, { borderBottomColor: colors.border }]}
                  onPress={closeDrawer}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={cat.gradient as unknown as [string, string]}
                    style={styles.drawerItemIcon}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  >
                    <Ionicons name={cat.icon as any} size={18} color="#FFF" />
                  </LinearGradient>
                  <View style={styles.drawerItemInfo}>
                    <Text style={[styles.drawerItemName, { color: colors.text }]}>{cat.name}</Text>
                    <Text style={[styles.drawerItemCount, { color: colors.textMuted }]}>{cat.courseCount} {t('course')}</Text>
                  </View>
                  <View style={[styles.drawerItemArrow, { backgroundColor: colors.primary + '10' }]}>
                    <Ionicons name="chevron-back" size={14} color={colors.primary} />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md, gap: Spacing.sm,
  },
  topIconBtn: {
    width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  notifDot: { position: 'absolute', top: 9, right: 9, width: 7, height: 7, borderRadius: 4 },
  cartBadge: { position: 'absolute', top: 4, right: 4, minWidth: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3 },
  cartBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  locationBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.xl, borderWidth: 1,
  },
  locationText: { flex: 1, fontSize: FontSize.sm, fontWeight: '600' },

  // Sticky bar
  stickyBar: {
    position: 'absolute', left: 0, right: 0, zIndex: 100,
    paddingTop: Spacing.sm, paddingBottom: Spacing.sm, ...Shadow.sm,
  },

  // Ads - Image Based
  adSection: { marginTop: Spacing.md },
  adCard: { width: width - 40, marginHorizontal: 20 },
  adImageWrap: {
    borderRadius: BorderRadius.xxl, overflow: 'hidden', height: 170,
  },
  adImage: { width: '100%', height: '100%' },
  adOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg, paddingTop: 40,
  },
  adContent: {},
  adTitle: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '800', marginBottom: 2 },
  adSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.sm },
  adDots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: Spacing.md },
  adDot: { width: 8, height: 8, borderRadius: 4 },
  adDotActive: { width: 22, borderRadius: 5 },

  // Categories
  categoriesList: { paddingHorizontal: Spacing.xl },

  // Filters
  filterSection: { marginTop: Spacing.lg, marginBottom: Spacing.sm },
  filterList: { paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.lg + 2, paddingVertical: Spacing.sm + 3,
    borderRadius: BorderRadius.full,
  },
  filterText: { fontSize: FontSize.sm, fontWeight: '700' },

  // Single Column Courses
  coursesList: {
    paddingHorizontal: Spacing.xl, marginTop: Spacing.lg, gap: Spacing.md,
  },

  // Inline ads between courses
  inlineAd: {
    borderRadius: BorderRadius.xl, overflow: 'hidden', height: 170,
    marginVertical: Spacing.xl,
  },
  inlineAdImage: { width: '100%', height: '100%' },
  inlineAdOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg, paddingTop: 50,
  },
  inlineAdTitle: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '800' },
  inlineAdSub: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.xs, marginTop: 2 },

  // Drawer
  drawerOverlay: { flex: 1, flexDirection: 'row' },
  drawerClose: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  drawer: { width: width * 0.78 },
  drawerHeaderBg: { overflow: 'hidden' },
  drawerHeader: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xl },
  drawerCloseBtn: {
    width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.lg,
  },
  drawerHeaderInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 4 },
  drawerTitle: { fontSize: FontSize.xxl, fontWeight: '800', color: '#FFF' },
  drawerSub: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm },
  drawerItem: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg, borderBottomWidth: 1, gap: Spacing.md,
  },
  drawerItemIcon: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  drawerItemInfo: { flex: 1 },
  drawerItemName: { fontSize: FontSize.md, fontWeight: '600' },
  drawerItemCount: { fontSize: FontSize.sm, marginTop: 2 },
  drawerItemArrow: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
});
