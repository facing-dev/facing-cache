import { mkdirSync, accessSync, readdirSync, readFileSync, rmSync, writeFileSync, constants, rmdirSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Storage } from "./storage.mts";

export class StorageFS implements Storage {
    private readonly dir: string
    private readonly maxFileCount: number
    constructor(dir: string, maxFileCount = 100) {
        this.dir = dir
        this.maxFileCount = maxFileCount
    }
    private has(fileName: string) {
        const Files = readdirSync(this.dir)
        return Files.findIndex(ite => ite === fileName) >= 0
    }

    private getFilePath(fileName: string) {
        return resolve(this.dir, `./${fileName}`)
    }
    private checkDir() {
        const dir = this.dir
        try {
            accessSync(dir, constants.F_OK)
        }
        catch (e) {
            mkdirSync(dir)
        }
    }
    get<T = any>(key: string): T | undefined {
        this.checkDir()
        const Files = readdirSync(this.dir)
        if (this.has(key)) {
            return JSON.parse(readFileSync(this.getFilePath(key), 'utf-8'));
        }
        return undefined
    }
    set<T = any>(key: string, data: T): void {
        this.checkDir()
        const dir = this.dir

        const Files = readdirSync(dir)
        if (Files.length >= this.maxFileCount) {
            for (const fileName of Files) {
                rmSync(this.getFilePath(fileName))
            }
            rmdirSync(dir)
            mkdirSync(dir)
        }

        const filePath = this.getFilePath(key)
        if (this.has(key)) {
            rmSync(filePath)
        }
        writeFileSync(filePath, JSON.stringify(data), 'utf-8')
    }
}