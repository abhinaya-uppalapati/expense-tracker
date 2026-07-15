const path = require('path');
const dotenv = require('dotenv');
const envPath = path.resolve(__dirname, '.env');
const envResult = dotenv.config({ path: envPath });
if (envResult.error) {
  console.warn('⚠️ Unable to load .env file from backend directory, continuing with process env only.');
}
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'dev-expense-tracker-secret';
}
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');

const DEFAULT_PORT = 5000;
const MAX_PORT = 5010;

const startServer = async () => {
  await connectDB();

  let port = parseInt(process.env.PORT, 10) || DEFAULT_PORT;

  for (; port <= MAX_PORT; port += 1) {
    try {
      await new Promise((resolve, reject) => {
        const server = http.createServer(app);
        server.on('error', reject);
        server.listen(port, () => {
          console.log(`🚀 Server running on http://localhost:${port}`);
          console.log(`📊 Environment: ${process.env.NODE_ENV}`);
          resolve(server);
        });
      });
      return;
    } catch (err) {
      if (err && err.code === 'EADDRINUSE') {
        console.warn(`Port ${port} already in use, trying ${port + 1}...`);
        continue;
      }
      console.error('Failed to start server:', err);
      process.exit(1);
    }
  }

  console.error(`Could not bind to any port between ${DEFAULT_PORT} and ${MAX_PORT}.`);
  process.exit(1);
};

startServer().catch((err) => {
  console.error('Failed to start backend:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});
