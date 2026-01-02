type CacheItem<T> = {
    data: T;
    timestamp: number;
};

class CacheManager {
    private cache: Map<string, CacheItem<any>> = new Map();
    private defaultTTL: number = 5 * 60 * 1000; // 5 minutes

    get<T>(key: string): T | null {
        const item = this.cache.get(key);
        if (!item) return null;

        if (Date.now() - item.timestamp > this.defaultTTL) {
            this.cache.delete(key);
            return null;
        }

        return item.data;
    }

    set<T>(key: string, data: T): void {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    invalidate(key: string): void {
        this.cache.delete(key);
    }

    invalidatePattern(pattern: string): void {
        for (const key of this.cache.keys()) {
            if (key.includes(pattern)) {
                this.cache.delete(key);
            }
        }
    }

    clear(): void {
        this.cache.clear();
    }
}

export const cache = new CacheManager();
