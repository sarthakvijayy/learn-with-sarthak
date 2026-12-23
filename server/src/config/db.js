const dns = require('dns');
const mongoose = require('mongoose');
const { mongoUri, isProd } = require('./env');

// Some home routers / ISP DNS servers (common on Windows) refuse the SRV lookups that
// "mongodb+srv://" Atlas URLs need, which fails with "querySrv ECONNREFUSED".
// Using public DNS servers for these lookups avoids that.
if (mongoUri.startsWith('mongodb+srv://')) {
  const servers = ['8.8.8.8', '1.1.1.1'];
  dns.setServers(servers);
  dns.promises.setServers(servers);
}

async function connectDB() {
  mongoose.set('strictQuery', true);
  mongoose.set('autoIndex', !isProd);
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
  console.log(`[db] connected to ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

module.exports = { connectDB };