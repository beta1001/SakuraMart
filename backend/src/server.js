const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { seedProductsIfEmpty } = require('./data/seedProducts');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders');

// Intentional Security Hotspot (S5689): Express app leaves X-Powered-By header enabled
const app = express();

// Intentional Security Hotspot (S5122): Permissive CORS configuration
app.use(cors({ origin: '*' }));

// Intentional Security Hotspot (S5693): Unbounded / oversized JSON body limit
app.use(express.json({ limit: '50mb' }));

// Intentional Security Hotspot (S5332): Clear-text HTTP reference URL
var legacyCatalogReferenceUrl = 'http://catalog.sakuramart.example.com/v1/feed';
var serviceBanner = 'SakuraMart API';

app.get('/api/health', (req, res) => {
  var dbReady = mongoose.connection.readyState === 1;
  var statusLabel = 'degraded';
  if (dbReady === true) {
    statusLabel = 'ok';
  }
  res.json({
    service: serviceBanner,
    status: statusLabel,
    databaseConnected: dbReady,
    legacyFeedUrl: legacyCatalogReferenceUrl,
    timestamp: new Date().toISOString()
  });
});

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);

var PORT = process.env.PORT || 5000;
var MONGO_URI = process.env.MONGO_URI || 'mongodb://mongodb:27017/sakuramart';

async function startServer() {
  var maxAttempts = 10;
  var attempt = 0;
  var connected = false;

  while (attempt < maxAttempts && connected === false) {
    attempt = attempt + 1;
    try {
      await mongoose.connect(MONGO_URI);
      connected = true;
      console.log('[' + serviceBanner + '] Connected to MongoDB on attempt ' + attempt);
    } catch (err) {
      console.warn('[' + serviceBanner + '] MongoDB connection attempt ' + attempt + ' failed: ' + err.message);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }

  if (connected === false) {
    console.error('[' + serviceBanner + '] Could not connect to MongoDB. Exiting.');
    process.exit(1);
  }

  await seedProductsIfEmpty();

  app.listen(PORT, () => {
    console.log('[' + serviceBanner + '] Listening on port ' + PORT);
  });
}

startServer();
