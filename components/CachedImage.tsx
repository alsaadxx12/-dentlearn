import * as FileSystem from 'expo-file-system';
import React, { useEffect, useState } from 'react';
import { Image, ImageStyle, Platform, StyleProp, View } from 'react-native';

const CACHE_DIR = `${FileSystem.cacheDirectory || ''}img_cache/`;

// Simple hash for URL -> filename
function hashUrl(url: string): string {
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
        const char = url.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0;
    }
    return Math.abs(hash).toString(36);
}

// Ensure cache directory exists
let dirReady = false;
async function ensureCacheDir() {
    if (dirReady) return;
    const info = await FileSystem.getInfoAsync(CACHE_DIR);
    if (!info.exists) {
        await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
    }
    dirReady = true;
}

// In-memory map to avoid re-checking disk
const memoryCache: Record<string, string> = {};

interface CachedImageProps {
    uri: string;
    style?: StyleProp<ImageStyle>;
    resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
}

export default function CachedImage({ uri, style, resizeMode = 'cover' }: CachedImageProps) {
    // On web, just use regular Image (no file system caching needed, browser handles it)
    if (Platform.OS === 'web') {
        return <Image source={{ uri }} style={style} resizeMode={resizeMode} />;
    }

    const [source, setSource] = useState<string | null>(memoryCache[uri] || null);

    useEffect(() => {
        if (!uri) return;
        if (memoryCache[uri]) {
            setSource(memoryCache[uri]);
            return;
        }

        let cancelled = false;

        (async () => {
            try {
                await ensureCacheDir();
                const ext = uri.includes('.png') ? '.png' : '.jpg';
                const filePath = CACHE_DIR + hashUrl(uri) + ext;
                const fileInfo = await FileSystem.getInfoAsync(filePath);

                if (fileInfo.exists) {
                    memoryCache[uri] = filePath;
                    if (!cancelled) setSource(filePath);
                    return;
                }

                // Download to cache
                const result = await FileSystem.downloadAsync(uri, filePath);
                if (result.status === 200) {
                    memoryCache[uri] = result.uri;
                    if (!cancelled) setSource(result.uri);
                } else {
                    if (!cancelled) setSource(uri);
                }
            } catch {
                if (!cancelled) setSource(uri);
            }
        })();

        return () => { cancelled = true; };
    }, [uri]);

    if (!source) {
        return <View style={style as any} />;
    }

    return (
        <Image
            source={{ uri: source }}
            style={style}
            resizeMode={resizeMode}
            fadeDuration={200}
        />
    );
}
