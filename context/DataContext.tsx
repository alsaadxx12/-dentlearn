import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Image } from 'react-native';
import type { Ad, Category, Course, Lesson } from '../data/courses';
import { db } from '../firebase';

interface DataContextType {
    courses: Course[];
    categories: Category[];
    ads: Ad[];
    loading: boolean;
}

const DataContext = createContext<DataContextType>({
    courses: [],
    categories: [],
    ads: [],
    loading: true,
});

export const useData = () => useContext(DataContext);

/** Map a Firestore course doc to the app's Course interface */
function mapCourse(doc: any): Course {
    const d = doc;
    const videos = d.videos || [];
    const lessons: Lesson[] = videos
        .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
        .map((v: any, i: number) => ({
            id: `${d.id}_lesson_${i}`,
            title: v.title || `الدرس ${i + 1}`,
            duration: '',
            isLocked: i > 0,
            videoUrl: v.url || '',
        }));

    const sellingPrice = d.sellingPrice || 0;
    const discount = d.discount || 0;
    const finalPrice = discount > 0 ? Math.round(sellingPrice * (1 - discount / 100)) : sellingPrice;

    return {
        id: d.id,
        title: d.title || '',
        titleEn: d.titleEn || d.title || '',
        instructor: d.instructor || '',
        instructorAvatar: '👨‍⚕️',
        description: d.description || '',
        descriptionEn: d.descriptionEn || d.description || '',
        price: finalPrice,
        originalPrice: sellingPrice,
        rating: d.rating || 0,
        reviewCount: d.reviewCount || 0,
        studentsCount: d.studentsCount || 0,
        duration: d.duration || `${lessons.length} دروس`,
        lessonsCount: lessons.length,
        level: d.level || 'مبتدئ',
        category: d.category || '',
        categoryId: d.categoryId || d.category || '',
        image: d.image || '',
        isFeatured: d.isFeatured ?? true,
        isPopular: d.isPopular ?? true,
        isBestSelling: d.isBestSelling ?? false,
        hasDiscount: discount > 0,
        tags: d.tags || [],
        lessons,
    };
}

/** Map a Firestore category doc to the app's Category interface */
function mapCategory(doc: any): Category {
    const d = doc;
    return {
        id: d.id,
        name: d.name || '',
        nameEn: d.nameEn || '',
        icon: d.icon || 'medical',
        image: d.image || '',
        courseCount: d.courseCount || 0,
        gradient: d.gradient || ['#00B894', '#00CEC9'],
    };
}

/** Map a Firestore ad doc to the app's Ad interface */
function mapAd(doc: any): Ad {
    const d = doc;
    return {
        id: d.id,
        title: d.title || '',
        subtitle: d.subtitle || d.description || '',
        gradient: d.gradient || ['#00B894', '#00CEC9'],
        emoji: d.emoji || '📚',
        image: d.image || '',
    };
}

/** Prefetch all images and wait for them to complete */
async function prefetchImages(urls: string[]): Promise<void> {
    const validUrls = urls.filter(u => !!u);
    if (validUrls.length === 0) return;
    // Wait for ALL images to download into cache, with a 8s timeout
    await Promise.race([
        Promise.allSettled(validUrls.map(url => Image.prefetch(url))),
        new Promise(resolve => setTimeout(resolve, 8000)),
    ]);
}

export function DataProvider({ children }: { children: React.ReactNode }) {
    const [courses, setCourses] = useState<Course[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [ads, setAds] = useState<Ad[]>([]);
    const [loading, setLoading] = useState(true);
    const firstLoad = useRef(true);

    useEffect(() => {
        let loaded = { courses: false, categories: false, ads: false };
        let tempCourses: Course[] = [];
        let tempCategories: Category[] = [];
        let tempAds: Ad[] = [];

        const checkDone = async () => {
            if (loaded.courses && loaded.categories && loaded.ads) {
                // On first load, wait for ALL images to be cached before showing content
                if (firstLoad.current) {
                    firstLoad.current = false;
                    const allImages = [
                        ...tempCourses.map(c => c.image),
                        ...tempCategories.map(c => c.image),
                        ...tempAds.map(a => a.image),
                    ];
                    await prefetchImages(allImages);
                }
                setLoading(false);
            }
        };

        // Subscribe to courses
        const unsubCourses = onSnapshot(
            query(collection(db, 'courses'), orderBy('createdAt', 'desc')),
            (snap) => {
                const data = snap.docs.map(doc => mapCourse({ id: doc.id, ...doc.data() }));
                tempCourses = data;
                setCourses(data);
                loaded.courses = true;
                checkDone();
            },
            () => { loaded.courses = true; checkDone(); }
        );

        // Subscribe to categories
        const unsubCategories = onSnapshot(
            collection(db, 'categories'),
            (snap) => {
                const data = snap.docs.map(doc => mapCategory({ id: doc.id, ...doc.data() }));
                tempCategories = data;
                setCategories(data);
                loaded.categories = true;
                checkDone();
            },
            () => { loaded.categories = true; checkDone(); }
        );

        // Subscribe to ads
        const unsubAds = onSnapshot(
            collection(db, 'ads'),
            (snap) => {
                const data = snap.docs.map(doc => mapAd({ id: doc.id, ...doc.data() }));
                tempAds = data;
                setAds(data);
                loaded.ads = true;
                checkDone();
            },
            () => { loaded.ads = true; checkDone(); }
        );

        return () => {
            unsubCourses();
            unsubCategories();
            unsubAds();
        };
    }, []);

    return (
        <DataContext.Provider value={{ courses, categories, ads, loading }}>
            {children}
        </DataContext.Provider>
    );
}
