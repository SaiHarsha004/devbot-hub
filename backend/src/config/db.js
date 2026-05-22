const mongoose = require('mongoose');

/**
 * connectDB — establishes a Mongoose connection with a tuned connection pool.
 *
 * Pool sizing guide:
 *   maxPoolSize: Maximum open connections at any time.
 *     - Set to 20 for a typical API server with moderate concurrency.
 *     - Increase if many concurrent requests are queuing for a connection.
 *     - Decrease if your Atlas/server tier has a lower connection limit.
 *   minPoolSize: Connections kept open even when idle.
 *     - 5 means the pool is pre-warmed, avoiding cold-start latency on spikes.
 *   serverSelectionTimeoutMS:
 *     - How long the driver waits to find an available server before throwing.
 *     - 5 000ms is tight enough to surface outages fast without hanging requests.
 *   socketTimeoutMS:
 *     - How long a send/receive on a socket may take before timing out.
 *     - 45 000ms accommodates slow aggregation pipelines without runaway hangs.
 *   family: 4
 *     - Forces IPv4. Prevents slow DNS fallback on hosts that prefer IPv6
 *       but have no IPv6 route to MongoDB (common in Docker / VPS setups).
 */
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            maxPoolSize: 20,
            minPoolSize: 5,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            family: 4,
        });
        console.log('MongoDB connected');
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        if (process.env.NODE_ENV !== 'production') {
            console.log('Falling back to an in-memory MongoDB instance for local development...');
            try {
                const { MongoMemoryServer } = require('mongodb-memory-server');
                const mongoServer = await MongoMemoryServer.create();
                const uri = mongoServer.getUri();
                await mongoose.connect(uri, {
                    maxPoolSize: 20,
                    minPoolSize: 5,
                    serverSelectionTimeoutMS: 5000,
                    family: 4,
                });
                console.log(`In-memory MongoDB connected successfully at: ${uri}`);
            } catch (fallbackError) {
                console.error(`Failed to launch in-memory MongoDB: ${fallbackError.message}`);
                process.exit(1);
            }
        } else {
            process.exit(1);
        }
    }
};

module.exports = connectDB;
