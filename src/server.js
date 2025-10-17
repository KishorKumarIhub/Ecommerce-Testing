require('dotenv').config();
const http = require('http');
const { buildApp } = require('./app');
const { connectDatabase } = require('./config/db');

async function start() {
  const port = process.env.PORT || 4000;
  try {
    await connectDatabase(process.env.MONGO_URI);
    const app = buildApp();
    const server = http.createServer(app);
    server.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API running on port ${port}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();


