import { defineConfig } from 'vite';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const repoName = 'barbeariadosheik';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  base: isGitHubPages ? `/${repoName}/` : '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    minify: 'esbuild',
    target: 'es2020',
    rollupOptions: {
      input: {
        main: 'index.html',
        agendamento: 'agendamento.html',
        admin: 'admin/index.html',
        cancelar: 'cancelar.html',
      },
      output: {
        manualChunks: {
          'vendor-firebase': ['firebase/app', 'firebase/firestore'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 3000,
    open: true,
    host: true,
  },
  preview: {
    port: 3000,
    host: true,
  },
  optimizeDeps: {
    include: [],
  },
});