import { type IdentityTarget, type IdentityGenerator, IdentityManager } from "facing-identity";
import type { Storage } from './storage.mjs'
import { StorageMemory } from './storageMemory.mjs'
export type Key = IdentityTarget
export class CacheManager {
    private idm: IdentityManager
    private storage: Storage
    constructor(storage?: Storage, identityGenerator?: IdentityGenerator) {
        this.idm = new IdentityManager(identityGenerator)
        this.storage = storage ?? new StorageMemory
    }
    create(keys?: Key | ReadonlyArray<Key>) {
        const self = this
        const arr: Key[] = keys ? (Array.isArray(keys) ? keys : [keys]) : []
        function cache<T>(keys: Key | ReadonlyArray<Key>, init: () => Promise<T>): Promise<T>
        function cache<T>(keys: Key | ReadonlyArray<Key>, init: () => T): T
        function cache<T>(keys: Key | ReadonlyArray<Key>, init: () => Promise<T> | T): Promise<T> | T {
            const _arr: Key[] = [...arr, ...(Array.isArray(keys) ? keys : [keys])]
            const key = self.idm.chain(_arr)
            let data: T | undefined = self.storage.get(key)
            if (data === undefined) {
                const _data: T | Promise<T> = init()
                if (_data instanceof Promise) {
                    return _data.then((__data) => {
                        self.storage.set(key, __data)
                        return __data
                    })
                } else {
                    self.storage.set(key, _data)
                    return _data
                }
            } else {
                return data
            }
        }
        return cache
    }
    
}