/**
 * Migration script: backfill voteScore: 0 for all Question documents
 * that are missing the field (undefined or null).
 *
 * Usage:
 *   node backend/scripts/migrateVoteScore.js
 *
 * Requires MONGO_URI in environment (or .env at project root).
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const mongoose = require('mongoose');

async function run() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error('MONGO_URI not set. Please add it to your .env file.');
        process.exit(1);
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('Connected.');

    const Question = require('../src/models/Question');

    const result = await Question.updateMany(
        { voteScore: { $in: [null, undefined] } },
        { $set: { voteScore: 0 } }
    );

    console.log(`Migration complete. Documents updated: ${result.modifiedCount}`);
    await mongoose.disconnect();
    console.log('Disconnected.');
}

run().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
});
