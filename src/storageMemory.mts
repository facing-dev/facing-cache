import type { Storage } from "./storage.mts";
export class StorageMemory implements Storage {
    private cache: Map<string, any> = new Map
    get<T = any>(key: string): T | undefined {
        return this.cache.get(key)
    }
    set<T = any>(key: string, data: T): void {
        this.cache.set(key, data)
    }
}