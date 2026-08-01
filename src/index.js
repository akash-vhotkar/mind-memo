require('dotenv').config();
const app = require('./app');
const { connectMongo } = require('./database/mongodb');
const scheduler = require('./scheduler');

const PORT = process.env.PORT || 3000;

connectMongo().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
  scheduler.start();
});
