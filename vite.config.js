import { defineConfig, loadEnv } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // Add the basicSsl plugin
    plugins: [
      basicSsl()
    ],
    // Define environment variables for your app
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY)
    },
    // The plugin will automatically configure the https server
    server: {
      https: true
    }
  }
});