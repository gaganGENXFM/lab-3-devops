const express = require('express');
const helmet = require('helmet');

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10kb', strict: false }));

app.get('/', (req, res) => {
  res.send('Hello, World! This is a sample Node.js app.');
});

app.post('/data', (req, res) => {
  const data = req.body;

  if (
    data === null ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).length === 0
  ) {
    return res.status(400).json({
      error: 'Request body must be a non-empty JSON object.',
    });
  }

  return res.json({
    message: 'Data received successfully.',
    data,
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 500
    ? err.status
    : 500;
  const message = status === 413
    ? 'Request body is too large.'
    : status === 400
      ? 'Invalid request.'
      : 'Internal server error.';

  return res.status(status).json({ error: message });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;
