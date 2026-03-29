const express = require('express');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const openapiDocument = require('./openapi.json');

const app = express();

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

app.get('/openapi.json', (req, res) => {
  res.json(openapiDocument);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiDocument, { explorer: true }));

// Serve the static frontend (no build step needed).
app.use(express.static(path.join(__dirname, '../../frontend')));

app.use('/api/health', require('./routes/health'));
app.use('/api/logs', require('./routes/logs'));

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

