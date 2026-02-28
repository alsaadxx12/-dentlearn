import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as ScreenCapture from 'expo-screen-capture';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Image,
    LayoutChangeEvent,
    Modal,
    PanResponder,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../../constants/i18n';
import { BorderRadius, FontSize, Shadow, Spacing, useTheme } from '../../constants/theme';
import { useCart } from '../../context/CartContext';
import { Course, Lesson } from '../../data/courses';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ===== WATCH PROGRESS STORAGE =====
const PROGRESS_KEY = 'watch_progress_';

async function saveWatchProgress(courseId: string, lessonId: string, positionMs: number) {
    try {
        const key = `${PROGRESS_KEY}${courseId}`;
        const data = JSON.parse(await AsyncStorage.getItem(key) || '{}');
        data[lessonId] = positionMs;
        await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch { }
}

async function getWatchProgress(courseId: string, lessonId: string): Promise<number> {
    try {
        const key = `${PROGRESS_KEY}${courseId}`;
        const data = JSON.parse(await AsyncStorage.getItem(key) || '{}');
        return data[lessonId] || 0;
    } catch { return 0; }
}

async function getAllProgress(courseId: string): Promise<Record<string, number>> {
    try {
        const key = `${PROGRESS_KEY}${courseId}`;
        return JSON.parse(await AsyncStorage.getItem(key) || '{}');
    } catch { return {}; }
}

// ===== FILTER TYPES =====
type FilterType = 'newest' | 'oldest' | 'favorites';

export default function MyCoursesScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t, lang } = useI18n();
    const { purchasedCourses, isFavorite } = useCart();

    // Page state
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterType>('newest');

    // Video modal state
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [playingLesson, setPlayingLesson] = useState<Lesson | null>(null);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const videoRef = useRef<Video>(null);

    // Video controls
    const [isPlaying, setIsPlaying] = useState(false);
    const [isBuffering, setIsBuffering] = useState(false);
    const [duration, setDuration] = useState(0);
    const [position, setPosition] = useState(0);
    const [showControls, setShowControls] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);
    const [watchedLessons, setWatchedLessons] = useState<Set<string>>(new Set());
    const [lessonProgress, setLessonProgress] = useState<Record<string, number>>({});
    const [isSeeking, setIsSeeking] = useState(false);
    const [seekPosition, setSeekPosition] = useState(0);

    // Animations
    const controlsOpacity = useRef(new Animated.Value(1)).current;
    const controlsTimeout = useRef<NodeJS.Timeout | null>(null);
    const progressBarWidth = useRef(0);

    // Refs to avoid stale closures in PanResponder
    const durationRef = useRef(duration);
    durationRef.current = duration;
    const seekPosRef = useRef(0);

    // PanResponder for draggable progress bar
    const progressPanResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: (evt) => {
                setIsSeeking(true);
                const barWidth = progressBarWidth.current;
                if (barWidth > 0 && durationRef.current > 0) {
                    const touchX = evt.nativeEvent.locationX;
                    const percent = Math.max(0, Math.min(1, touchX / barWidth));
                    const newPos = percent * durationRef.current;
                    seekPosRef.current = newPos;
                    setSeekPosition(newPos);
                }
                if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
            },
            onPanResponderMove: (evt) => {
                const barWidth = progressBarWidth.current;
                if (barWidth > 0 && durationRef.current > 0) {
                    const touchX = evt.nativeEvent.locationX;
                    const percent = Math.max(0, Math.min(1, touchX / barWidth));
                    const newPos = percent * durationRef.current;
                    seekPosRef.current = newPos;
                    setSeekPosition(newPos);
                }
            },
            onPanResponderRelease: async () => {
                setIsSeeking(false);
                if (videoRef.current) {
                    await videoRef.current.setPositionAsync(seekPosRef.current);
                }
                setPosition(seekPosRef.current);
            },
        })
    ).current;

    // ===== SCREEN CAPTURE PREVENTION =====
    useEffect(() => {
        if (Platform.OS === 'web') return;
        if (showVideoModal) {
            ScreenCapture.preventScreenCaptureAsync();
        } else {
            ScreenCapture.allowScreenCaptureAsync();
        }
        return () => { ScreenCapture.allowScreenCaptureAsync(); };
    }, [showVideoModal]);

    // ===== FILTER & SEARCH =====
    const filteredCourses = React.useMemo(() => {
        let result = [...purchasedCourses];

        // Search
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(c =>
                c.title.toLowerCase().includes(q) ||
                (c.titleEn || '').toLowerCase().includes(q) ||
                c.instructor.toLowerCase().includes(q)
            );
        }

        // Filter
        switch (activeFilter) {
            case 'oldest':
                result.reverse();
                break;
            case 'favorites':
                result = result.filter(c => isFavorite(c.id));
                break;
            case 'newest':
            default:
                break;
        }
        return result;
    }, [purchasedCourses, searchQuery, activeFilter, isFavorite]);

    // ===== COURSE FUNCTIONS =====
    const openCourseVideos = async (course: Course) => {
        setSelectedCourse(course);
        setPlayingLesson(null);
        setShowVideoModal(true);
        // Load saved progress
        const progress = await getAllProgress(course.id);
        setLessonProgress(progress);
    };

    const playVideo = async (lesson: Lesson) => {
        setPlayingLesson(lesson);
        setIsPlaying(true);
        setShowControls(true);
        autoHideControls();
        // Restore saved position
        if (selectedCourse) {
            const savedPos = await getWatchProgress(selectedCourse.id, lesson.id);
            if (savedPos > 0) {
                setTimeout(async () => {
                    if (videoRef.current) {
                        await videoRef.current.setPositionAsync(savedPos);
                    }
                }, 500);
            }
        }
    };

    const playNextLesson = () => {
        if (!selectedCourse || !playingLesson) return;
        const idx = selectedCourse.lessons.findIndex(l => l.id === playingLesson.id);
        if (idx < selectedCourse.lessons.length - 1) {
            setWatchedLessons(prev => new Set(prev).add(playingLesson.id));
            playVideo(selectedCourse.lessons[idx + 1]);
        }
    };

    const playPrevLesson = () => {
        if (!selectedCourse || !playingLesson) return;
        const idx = selectedCourse.lessons.findIndex(l => l.id === playingLesson.id);
        if (idx > 0) {
            playVideo(selectedCourse.lessons[idx - 1]);
        }
    };

    const replayLesson = async () => {
        if (videoRef.current) {
            await videoRef.current.setPositionAsync(0);
            await videoRef.current.playAsync();
            setIsPlaying(true);
        }
    };

    const onVideoEnd = () => {
        if (playingLesson) {
            setWatchedLessons(prev => new Set(prev).add(playingLesson.id));
        }
        playNextLesson();
    };

    const closeVideoModal = () => {
        // Save position before closing
        if (selectedCourse && playingLesson && position > 0) {
            saveWatchProgress(selectedCourse.id, playingLesson.id, position);
        }
        setShowVideoModal(false);
        setSelectedCourse(null);
        setPlayingLesson(null);
        setIsPlaying(false);
        setIsFullscreen(false);
        setPosition(0);
        setDuration(0);
    };

    // ===== VIDEO CONTROLS =====
    const togglePlayPause = async () => {
        if (!videoRef.current) return;
        if (isPlaying) {
            await videoRef.current.pauseAsync();
        } else {
            await videoRef.current.playAsync();
        }
        setIsPlaying(!isPlaying);
        autoHideControls();
    };

    const autoHideControls = () => {
        if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
        setShowControls(true);
        Animated.timing(controlsOpacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
        controlsTimeout.current = setTimeout(() => {
            Animated.timing(controlsOpacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => setShowControls(false));
        }, 4000);
    };

    const toggleControls = () => {
        if (showControls) {
            Animated.timing(controlsOpacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => setShowControls(false));
        } else {
            setShowControls(true);
            Animated.timing(controlsOpacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
            autoHideControls();
        }
    };

    const seekForward = async () => {
        if (videoRef.current) {
            await videoRef.current.setPositionAsync(Math.min(position + 10000, duration));
            autoHideControls();
        }
    };

    const seekBackward = async () => {
        if (videoRef.current) {
            await videoRef.current.setPositionAsync(Math.max(position - 10000, 0));
            autoHideControls();
        }
    };

    const changeSpeed = async (speed: number) => {
        setPlaybackSpeed(speed);
        setShowSpeedMenu(false);
        if (videoRef.current) {
            await videoRef.current.setRateAsync(speed, true);
        }
    };

    const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

    // Save progress periodically
    const lastSaveTime = useRef(0);
    const onPlaybackStatusUpdate = useCallback((status: AVPlaybackStatus) => {
        if (!status.isLoaded) {
            setIsBuffering(true);
            return;
        }
        setIsBuffering(status.isBuffering || false);
        setIsPlaying(status.isPlaying || false);
        setDuration(status.durationMillis || 0);
        // Don't update position while user is dragging the seek bar
        if (!isSeeking) {
            setPosition(status.positionMillis || 0);
        }

        // Auto-save every 5 seconds
        const now = Date.now();
        if (now - lastSaveTime.current > 5000 && selectedCourse && playingLesson) {
            lastSaveTime.current = now;
            saveWatchProgress(selectedCourse.id, playingLesson.id, status.positionMillis || 0);
        }

        if (status.didJustFinish) {
            onVideoEnd();
        }
    }, [playingLesson, selectedCourse]);

    const formatTime = (ms: number) => {
        const totalSec = Math.floor(ms / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const progressPercent = duration > 0 ? (position / duration) * 100 : 0;
    const displayTitle = (course: Course) => lang === 'en' && course.titleEn ? course.titleEn : course.title;

    const getLessonIndex = () => {
        if (!selectedCourse || !playingLesson) return 0;
        return selectedCourse.lessons.findIndex(l => l.id === playingLesson.id);
    };

    // ===================== RENDER =====================

    const filterOptions: { key: FilterType; label: string }[] = [
        { key: 'newest', label: lang === 'ar' ? 'الأحدث' : 'Newest' },
        { key: 'oldest', label: lang === 'ar' ? 'الأقدم' : 'Oldest' },
        { key: 'favorites', label: lang === 'ar' ? 'المفضلة' : 'Favorites' },
    ];

    const renderCourseCard = ({ item }: { item: Course }) => {
        const isFav = isFavorite(item.id);
        return (
            <TouchableOpacity
                style={[styles.courseCard, { backgroundColor: colors.card, borderColor: colors.border + '40' }]}
                activeOpacity={0.85}
                onPress={() => openCourseVideos(item)}
            >
                <View style={styles.courseImageWrapper}>
                    <Image source={{ uri: item.image }} style={styles.courseImage} />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)']} style={styles.courseImageOverlay} />
                    {/* Enrolled badge */}
                    <View style={[styles.enrolledBadge, { backgroundColor: colors.primary }]}>
                        <Ionicons name="checkmark-circle" size={12} color="#FFF" />
                        <Text style={styles.enrolledText}>{lang === 'ar' ? 'مسجل' : 'Enrolled'}</Text>
                    </View>
                    {/* Favorite icon */}
                    {isFav && (
                        <View style={styles.favBadge}>
                            <Ionicons name="heart" size={16} color="#FF6B6B" />
                        </View>
                    )}
                    {/* Lesson count */}
                    <View style={styles.lessonBadge}>
                        <Ionicons name="videocam" size={12} color="#FFF" />
                        <Text style={styles.lessonBadgeText}>{item.lessons.length}</Text>
                    </View>
                </View>
                <View style={styles.courseInfo}>
                    <Text style={[styles.courseTitle, { color: colors.text }]} numberOfLines={1}>
                        {displayTitle(item)}
                    </Text>
                    <View style={styles.courseMetaRow}>
                        <Text style={styles.courseInstructorEmoji}>{item.instructorAvatar}</Text>
                        <Text style={[styles.courseInstructor, { color: colors.textMuted }]} numberOfLines={1}>
                            {item.instructor}
                        </Text>
                    </View>
                </View>
                {/* Play arrow */}
                <View style={[styles.coursePlayIcon, { backgroundColor: colors.primary + '15' }]}>
                    <Ionicons name="chevron-forward" size={18} color={colors.primary} />
                </View>
            </TouchableOpacity>
        );
    };

    // ===================== VIDEO PLAYER AREA =====================
    const videoHeight = isFullscreen ? SCREEN_HEIGHT : 240;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle="dark-content" />

            {/* ===== SEARCH BAR + FILTERS ===== */}
            <View style={[styles.topBar, { paddingTop: insets.top + 8, backgroundColor: colors.background }]}>
                {/* Search */}
                <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border + '50' }]}>
                    <Ionicons name="search" size={18} color={colors.textMuted} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder={lang === 'ar' ? 'ابحث في كورساتي...' : 'Search my courses...'}
                        placeholderTextColor={colors.textMuted}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Filter chips */}
                <View style={styles.filterRow}>
                    {filterOptions.map(f => (
                        <TouchableOpacity
                            key={f.key}
                            style={[
                                styles.filterChip,
                                {
                                    backgroundColor: activeFilter === f.key ? colors.primary : colors.card,
                                    borderColor: activeFilter === f.key ? colors.primary : colors.border + '50',
                                },
                            ]}
                            onPress={() => setActiveFilter(f.key)}
                        >
                            <Ionicons
                                name={f.key === 'newest' ? 'time-outline' : f.key === 'oldest' ? 'hourglass-outline' : 'heart-outline'}
                                size={14}
                                color={activeFilter === f.key ? '#FFF' : colors.textMuted}
                            />
                            <Text style={[styles.filterText, { color: activeFilter === f.key ? '#FFF' : colors.text }]}>
                                {f.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                    <View style={{ flex: 1 }} />
                    <Text style={[styles.courseCount, { color: colors.textMuted }]}>
                        {filteredCourses.length} {lang === 'ar' ? 'كورس' : 'courses'}
                    </Text>
                </View>
            </View>

            {/* ===== COURSE LIST ===== */}
            {filteredCourses.length === 0 ? (
                <View style={styles.emptyState}>
                    <View style={[styles.emptyIconCircle, { backgroundColor: colors.primary + '12' }]}>
                        <Ionicons name={searchQuery ? 'search-outline' : 'school-outline'} size={48} color={colors.primary} />
                    </View>
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>
                        {searchQuery
                            ? (lang === 'ar' ? 'لا توجد نتائج' : 'No Results')
                            : (lang === 'ar' ? 'لا توجد كورسات بعد' : 'No Courses Yet')}
                    </Text>
                    <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                        {searchQuery
                            ? (lang === 'ar' ? 'جرب كلمات بحث مختلفة' : 'Try different search terms')
                            : (lang === 'ar' ? 'ابدأ رحلة التعلم بشراء أول كورس!' : 'Start by purchasing your first course!')}
                    </Text>
                    {!searchQuery && (
                        <TouchableOpacity onPress={() => router.push('/(tabs)' as any)}>
                            <LinearGradient colors={[colors.primary, colors.accent || '#00CEC9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.emptyBtn}>
                                <Ionicons name="compass-outline" size={20} color="#FFF" />
                                <Text style={styles.emptyBtnText}>{lang === 'ar' ? 'تصفح الكورسات' : 'Browse Courses'}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </View>
            ) : (
                <FlatList
                    data={filteredCourses}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                    renderItem={renderCourseCard}
                />
            )}

            {/* ===================== VIDEO PLAYER MODAL ===================== */}
            <Modal visible={showVideoModal} animationType="slide" onRequestClose={closeVideoModal} statusBarTranslucent>
                <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>

                    {/* ===== VIDEO PLAYER ===== */}
                    {playingLesson ? (
                        <View style={[styles.videoSection, isFullscreen && styles.videoFullscreen]}>
                            <TouchableOpacity
                                activeOpacity={1}
                                onPress={toggleControls}
                                style={[styles.videoWrapper, { height: videoHeight }]}
                            >
                                <Video
                                    ref={videoRef}
                                    source={{ uri: playingLesson.videoUrl || '' }}
                                    style={[styles.video, { height: videoHeight }]}
                                    useNativeControls={false}
                                    resizeMode={ResizeMode.CONTAIN}
                                    shouldPlay
                                    isLooping={false}
                                    onPlaybackStatusUpdate={onPlaybackStatusUpdate}
                                />

                                {/* Buffering */}
                                {isBuffering && (
                                    <View style={styles.bufferingOverlay}>
                                        <ActivityIndicator size="large" color={colors.primary} />
                                    </View>
                                )}

                                {/* Custom Controls */}
                                {showControls && (
                                    <Animated.View style={[styles.controlsOverlay, { opacity: controlsOpacity }]}>
                                        {/* Top bar - back, title, settings */}
                                        <LinearGradient colors={['rgba(0,0,0,0.7)', 'transparent']} style={styles.controlsTop}>
                                            <TouchableOpacity onPress={isFullscreen ? toggleFullscreen : closeVideoModal} style={styles.controlTopBtn}>
                                                <Ionicons name={lang === 'ar' ? 'arrow-forward' : 'arrow-back'} size={22} color="#FFF" />
                                            </TouchableOpacity>
                                            <View style={{ flex: 1, marginHorizontal: 12 }}>
                                                <Text style={styles.controlTitle} numberOfLines={1}>{playingLesson.title}</Text>
                                                <Text style={styles.controlSubtitle}>
                                                    {lang === 'ar' ? 'الدرس' : 'Lesson'} {getLessonIndex() + 1} / {selectedCourse?.lessons.length}
                                                </Text>
                                            </View>
                                            <TouchableOpacity onPress={() => setShowSpeedMenu(!showSpeedMenu)} style={styles.controlTopBtn}>
                                                <Text style={styles.speedLabel}>{playbackSpeed}x</Text>
                                            </TouchableOpacity>
                                        </LinearGradient>

                                        {/* Center - play/pause + seek */}
                                        <View style={styles.controlsCenter}>
                                            <TouchableOpacity onPress={seekBackward} style={styles.seekButton}>
                                                <Ionicons name="play-back" size={30} color="#FFF" />
                                                <Text style={styles.seekLabel}>10</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity onPress={togglePlayPause} style={styles.playPauseButton}>
                                                <View style={[styles.playPauseCircle, { backgroundColor: colors.primary }]}>
                                                    <Ionicons name={isPlaying ? 'pause' : 'play'} size={34} color="#FFF" />
                                                </View>
                                            </TouchableOpacity>

                                            <TouchableOpacity onPress={seekForward} style={styles.seekButton}>
                                                <Ionicons name="play-forward" size={30} color="#FFF" />
                                                <Text style={styles.seekLabel}>10</Text>
                                            </TouchableOpacity>
                                        </View>

                                        {/* Bottom - progress + actions */}
                                        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.controlsBottom}>
                                            {/* Draggable Progress bar */}
                                            <View style={styles.progressRow}>
                                                <Text style={styles.timeText}>{formatTime(isSeeking ? seekPosition : position)}</Text>
                                                <View
                                                    style={styles.progressBarTouchArea}
                                                    onLayout={(e: LayoutChangeEvent) => { progressBarWidth.current = e.nativeEvent.layout.width; }}
                                                    {...progressPanResponder.panHandlers}
                                                >
                                                    <View style={styles.progressBarBg}>
                                                        <View style={[styles.progressBarFill, { width: `${isSeeking ? (duration > 0 ? (seekPosition / duration) * 100 : 0) : progressPercent}%`, backgroundColor: colors.primary }]} />
                                                        <View style={[styles.progressThumb, { left: `${isSeeking ? (duration > 0 ? (seekPosition / duration) * 100 : 0) : progressPercent}%`, backgroundColor: colors.primary, transform: [{ scale: isSeeking ? 1.4 : 1 }] }]} />
                                                    </View>
                                                </View>
                                                <Text style={styles.timeText}>{formatTime(duration)}</Text>
                                            </View>

                                            {/* Bottom actions */}
                                            <View style={styles.bottomActions}>
                                                <TouchableOpacity onPress={playPrevLesson} style={styles.actionBtn}>
                                                    <Ionicons name="play-skip-back" size={20} color="#FFF" />
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={replayLesson} style={styles.actionBtn}>
                                                    <Ionicons name="refresh" size={20} color="#FFF" />
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={playNextLesson} style={styles.actionBtn}>
                                                    <Ionicons name="play-skip-forward" size={20} color="#FFF" />
                                                </TouchableOpacity>
                                                <View style={{ flex: 1 }} />
                                                <TouchableOpacity onPress={toggleFullscreen} style={styles.actionBtn}>
                                                    <Ionicons name={isFullscreen ? 'contract-outline' : 'expand-outline'} size={20} color="#FFF" />
                                                </TouchableOpacity>
                                            </View>
                                        </LinearGradient>
                                    </Animated.View>
                                )}

                                {/* Speed menu */}
                                {showSpeedMenu && (
                                    <View style={[styles.speedMenu, { backgroundColor: colors.card }]}>
                                        <Text style={[styles.speedMenuTitle, { color: colors.textMuted }]}>
                                            {lang === 'ar' ? 'سرعة التشغيل' : 'Speed'}
                                        </Text>
                                        {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map(s => (
                                            <TouchableOpacity
                                                key={s}
                                                style={[styles.speedOption, playbackSpeed === s && { backgroundColor: colors.primary + '15' }]}
                                                onPress={() => changeSpeed(s)}
                                            >
                                                <Text style={[styles.speedOptionText, { color: playbackSpeed === s ? colors.primary : colors.text }]}>
                                                    {s}x
                                                </Text>
                                                {playbackSpeed === s && <Ionicons name="checkmark" size={16} color={colors.primary} />}
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                    ) : (
                        /* Placeholder */
                        <View style={[styles.videoPlaceholder, { backgroundColor: colors.card }]}>
                            {/* Back button on placeholder */}
                            <TouchableOpacity onPress={closeVideoModal} style={[styles.placeholderBack, { top: insets.top + 8 }]}>
                                <Ionicons name={lang === 'ar' ? 'arrow-forward' : 'arrow-back'} size={22} color={colors.text} />
                            </TouchableOpacity>
                            <View style={[styles.placeholderIcon, { backgroundColor: colors.primary + '12' }]}>
                                <Ionicons name="play-circle" size={60} color={colors.primary} />
                            </View>
                            <Text style={[styles.placeholderTitle, { color: colors.text }]}>
                                {selectedCourse ? displayTitle(selectedCourse) : ''}
                            </Text>
                            <Text style={[styles.placeholderSub, { color: colors.textMuted }]}>
                                {lang === 'ar' ? 'اختر درساً من القائمة للمشاهدة' : 'Select a lesson to start watching'}
                            </Text>
                        </View>
                    )}

                    {/* ===== LESSON LIST (below video) ===== */}
                    {!isFullscreen && (
                        <View style={[styles.lessonListWrapper, { backgroundColor: colors.background }]}>
                            <FlatList
                                data={selectedCourse?.lessons || []}
                                keyExtractor={item => item.id}
                                contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: insets.bottom + 20, paddingTop: 12 }}
                                showsVerticalScrollIndicator={false}
                                ListHeaderComponent={
                                    <View style={styles.lessonListHeader}>
                                        <Text style={[styles.lessonListTitle, { color: colors.text }]}>
                                            {lang === 'ar' ? 'قائمة الدروس' : 'Lesson List'}
                                        </Text>
                                        <View style={[styles.lessonChip, { backgroundColor: colors.primary + '15' }]}>
                                            <Text style={[styles.lessonChipText, { color: colors.primary }]}>
                                                {selectedCourse?.lessons.length || 0} {lang === 'ar' ? 'درس' : 'lessons'}
                                            </Text>
                                        </View>
                                    </View>
                                }
                                renderItem={({ item, index }) => {
                                    const isCurrent = playingLesson?.id === item.id;
                                    const isWatched = watchedLessons.has(item.id);
                                    const savedPos = lessonProgress[item.id] || 0;
                                    const hasProgress = savedPos > 0;

                                    return (
                                        <TouchableOpacity
                                            style={[
                                                styles.lessonItem,
                                                {
                                                    backgroundColor: isCurrent ? colors.primary + '10' : colors.card,
                                                    borderColor: isCurrent ? colors.primary + '40' : colors.border + '30',
                                                },
                                            ]}
                                            onPress={() => playVideo(item)}
                                            activeOpacity={0.8}
                                        >
                                            {/* Number circle */}
                                            <View style={[
                                                styles.lessonNum,
                                                {
                                                    backgroundColor: isCurrent ? colors.primary : isWatched ? '#6C5CE7' : colors.textMuted + '25',
                                                },
                                            ]}>
                                                {isCurrent ? (
                                                    <Ionicons name="volume-high" size={14} color="#FFF" />
                                                ) : isWatched ? (
                                                    <Ionicons name="checkmark" size={14} color="#FFF" />
                                                ) : (
                                                    <Ionicons name="videocam" size={14} color={colors.textMuted} />
                                                )}
                                            </View>

                                            {/* Info */}
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.lessonTitle, { color: isCurrent ? colors.primary : colors.text }]} numberOfLines={2}>
                                                    {item.title}
                                                </Text>
                                                <View style={styles.lessonMetaRow}>
                                                    {item.duration ? (
                                                        <View style={styles.lessonMetaItem}>
                                                            <Ionicons name="time-outline" size={11} color={colors.textMuted} />
                                                            <Text style={[styles.lessonDuration, { color: colors.textMuted }]}>{item.duration}</Text>
                                                        </View>
                                                    ) : null}
                                                    {hasProgress && !isCurrent && (
                                                        <View style={[styles.resumeBadge, { backgroundColor: colors.primary + '15' }]}>
                                                            <Ionicons name="play-circle" size={10} color={colors.primary} />
                                                            <Text style={[styles.resumeText, { color: colors.primary }]}>
                                                                {lang === 'ar' ? 'متابعة' : 'Resume'}
                                                            </Text>
                                                        </View>
                                                    )}
                                                    {isWatched && !isCurrent && (
                                                        <View style={[styles.watchedBadge, { backgroundColor: '#6C5CE7' + '15' }]}>
                                                            <Text style={{ color: '#6C5CE7', fontSize: 10, fontWeight: '700' }}>
                                                                {lang === 'ar' ? 'تمت المشاهدة' : 'Watched'}
                                                            </Text>
                                                        </View>
                                                    )}
                                                </View>
                                            </View>

                                            {/* Play icon */}
                                            <View style={[styles.lessonPlayIcon, { backgroundColor: (isCurrent ? colors.primary : colors.textMuted) + '12' }]}>
                                                <Ionicons name={isCurrent ? 'pause' : 'play'} size={16} color={isCurrent ? colors.primary : colors.textMuted} />
                                            </View>
                                        </TouchableOpacity>
                                    );
                                }}
                            />
                        </View>
                    )}
                </View>
            </Modal>
        </View>
    );
}

// ===================== STYLES =====================
const styles = StyleSheet.create({
    container: { flex: 1 },

    // ===== Top Bar =====
    topBar: { paddingHorizontal: Spacing.lg, paddingBottom: 8 },
    searchContainer: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 10 : 6,
        borderRadius: 14, borderWidth: 1,
    },
    searchInput: { flex: 1, fontSize: 14, fontWeight: '500' },

    filterRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
    filterChip: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1,
    },
    filterText: { fontSize: 12, fontWeight: '600' },
    courseCount: { fontSize: 12, fontWeight: '600' },

    // ===== Empty =====
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md, paddingBottom: 80, paddingHorizontal: Spacing.xl },
    emptyIconCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
    emptyTitle: { fontSize: FontSize.xxl, fontWeight: '800' },
    emptySub: { fontSize: FontSize.md, textAlign: 'center', lineHeight: 22 },
    emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.md, borderRadius: BorderRadius.xl, marginTop: Spacing.md },
    emptyBtnText: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '700' },

    // ===== Course Card =====
    courseCard: {
        flexDirection: 'row', borderRadius: 16, marginBottom: 12,
        overflow: 'hidden', borderWidth: 1, ...Shadow.sm,
    },
    courseImageWrapper: { width: 110, height: 90, position: 'relative' },
    courseImage: { width: '100%', height: '100%' },
    courseImageOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 40 },
    enrolledBadge: {
        position: 'absolute', top: 6, left: 6,
        flexDirection: 'row', alignItems: 'center', gap: 3,
        paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8,
    },
    enrolledText: { color: '#FFF', fontSize: 9, fontWeight: '700' },
    favBadge: { position: 'absolute', top: 6, right: 6 },
    lessonBadge: {
        position: 'absolute', bottom: 6, right: 6,
        flexDirection: 'row', alignItems: 'center', gap: 3,
        backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8,
    },
    lessonBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
    courseInfo: { flex: 1, padding: 12, justifyContent: 'center' },
    courseTitle: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
    courseMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    courseInstructorEmoji: { fontSize: 14 },
    courseInstructor: { fontSize: 12, flex: 1 },
    coursePlayIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', alignSelf: 'center', marginRight: 10 },

    // ===== Video Modal =====
    modalContainer: { flex: 1 },

    // ===== Video Section =====
    videoSection: {},
    videoFullscreen: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999,
        backgroundColor: '#000',
    },
    videoWrapper: { position: 'relative', backgroundColor: '#000' },
    video: { width: '100%', backgroundColor: '#000' },

    bufferingOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)',
    },

    controlsOverlay: { ...StyleSheet.absoluteFillObject },

    controlsTop: {
        flexDirection: 'row', alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 50 : 12, paddingHorizontal: 12, paddingBottom: 16,
    },
    controlTopBtn: {
        width: 38, height: 38, borderRadius: 19,
        backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center',
    },
    controlTitle: { color: '#FFF', fontSize: 14, fontWeight: '700' },
    controlSubtitle: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 1 },

    controlsCenter: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 50,
    },
    seekButton: { alignItems: 'center' },
    seekLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '700', marginTop: -4 },
    playPauseButton: {},
    playPauseCircle: {
        width: 64, height: 64, borderRadius: 32,
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
    },

    controlsBottom: { paddingHorizontal: 14, paddingBottom: 12, paddingTop: 20 },
    progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    timeText: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '600', minWidth: 38 },
    progressBarTouchArea: { flex: 1, paddingVertical: 14, justifyContent: 'center' },
    progressBarBg: { height: 4, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 2, position: 'relative' },
    progressBarFill: { height: '100%', borderRadius: 2 },
    progressThumb: {
        position: 'absolute', top: -6, width: 16, height: 16, borderRadius: 8,
        borderWidth: 2.5, borderColor: '#FFF', marginLeft: -8,
    },
    bottomActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    actionBtn: {
        width: 38, height: 38, borderRadius: 19,
        backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center', alignItems: 'center',
    },

    speedLabel: { color: '#FFF', fontSize: 13, fontWeight: '800' },
    speedMenu: {
        position: 'absolute', top: 60, right: 12,
        borderRadius: 14, paddingVertical: 6, minWidth: 140,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 10,
    },
    speedMenuTitle: { fontSize: 11, fontWeight: '700', paddingHorizontal: 14, paddingVertical: 4, textTransform: 'uppercase' },
    speedOption: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8, marginHorizontal: 4,
    },
    speedOptionText: { fontSize: 14, fontWeight: '600' },

    // ===== Placeholder =====
    videoPlaceholder: {
        height: 260, justifyContent: 'center', alignItems: 'center', gap: 12,
        borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    },
    placeholderBack: { position: 'absolute', left: 16, zIndex: 10 },
    placeholderIcon: { width: 90, height: 90, borderRadius: 45, justifyContent: 'center', alignItems: 'center' },
    placeholderTitle: { fontSize: 17, fontWeight: '800' },
    placeholderSub: { fontSize: 13 },

    // ===== Lesson List =====
    lessonListWrapper: { flex: 1, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: -10 },
    lessonListHeader: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 12, paddingTop: 4,
    },
    lessonListTitle: { fontSize: 17, fontWeight: '800' },
    lessonChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    lessonChipText: { fontSize: 11, fontWeight: '700' },

    lessonItem: {
        flexDirection: 'row', alignItems: 'center',
        padding: 12, borderRadius: 14, marginBottom: 8, borderWidth: 1, gap: 10,
    },
    lessonNum: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    lessonTitle: { fontSize: 13, fontWeight: '600', lineHeight: 19 },
    lessonMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
    lessonMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    lessonDuration: { fontSize: 11 },
    resumeBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
    resumeText: { fontSize: 10, fontWeight: '700' },
    watchedBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
    lessonPlayIcon: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
});
