const { createApp } = require('./app');

const PORT = process.env.PORT || 3001;
const app = createApp();

const server = app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${PORT} is already in use. Stop the other process or run: lsof -ti :${PORT} | xargs kill`
    );
    process.exit(1);
  }
  throw err;
});
