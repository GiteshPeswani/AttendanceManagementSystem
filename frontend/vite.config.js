import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const scanTerminalLogger = () => ({
  name: 'scan-terminal-logger',
  configureServer(server) {
    server.middlewares.use('/__scan-log', (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.end();
        return;
      }
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        try {
          const { level = 'INFO', message } = JSON.parse(body || '{}');
          const time = new Date().toLocaleTimeString();
          console.log(`[QR-SCAN ${time}] [${level}] ${message}`);
        } catch {
          console.log(`[QR-SCAN] ${body}`);
        }
        res.statusCode = 204;
        res.end();
      });
    });
  }
});

export default defineConfig({
  plugins: [react(), scanTerminalLogger()],
});
