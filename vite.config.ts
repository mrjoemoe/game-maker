import { defineConfig } from "vite";

// Reference submodules contain unrelated HTML examples with their own toolchains.
export default defineConfig({ optimizeDeps: { entries: ["index.html"] } });
