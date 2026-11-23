import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
    input: "./src/index.ts",
    build: {
        lib: {
            name: 'lumidi',
            fileName: 'lumidi',
        }
    }
})