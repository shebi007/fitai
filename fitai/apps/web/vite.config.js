import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            // When VITE_API_URL is unset, axios uses relative URLs; forward /api to backend.
            "/api": {
                target: "http://localhost:5001",
                changeOrigin: true,
            },
        },
    },
});
