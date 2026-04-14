export interface Storage {
    get<T = any>(key: string): T | undefined
    set<T = any>(key: string, data: T): void
}