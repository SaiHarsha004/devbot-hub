const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
// Mongoose Models
const User = require('../src/models/User');
const Answer = require('../src/models/Answer');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/devbothub');
        console.log('MongoDB Connected to populate DevBot...');
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

const migrateBotAuthors = async () => {
    try {
        await connectDB();

        // 1. Ensure DevBot system user exists
        let devBotUser = await User.findOne({ email: 'devbot@devbothub.local' });
        
        if (!devBotUser) {
            console.log('Creating DevBot System User...');
            devBotUser = await User.create({
                username: 'DevBot',
                email: 'devbot@devbothub.local',
                password: 'devbotsystemsecret_do_not_use123!@', // Strong random un-loginable password
                role: 'admin',
                reputation: 99999,
                bio: 'The automated system AI agent orchestrator for DevBot Hub.'
            });
            console.log(`Created DevBot User with ID: ${devBotUser._id}`);
        } else {
            console.log(`DevBot User already exists with ID: ${devBotUser._id}`);
        }

        // 2. Find all answers with 'botName' defined but no 'author' assigned
        const orphanedBotAnswers = await Answer.find({ botName: { $exists: true, $ne: '' }, author: null });
        console.log(`Found ${orphanedBotAnswers.length} bot answers lacking an author reference.`);

        if (orphanedBotAnswers.length > 0) {
            // Bulk update to map DevBot author to all answers
            const filter = { botName: { $exists: true, $ne: '' }, author: null };
            const updateDoc = {
                $set: {
                    author: devBotUser._id
                },
            };
            const result = await Answer.updateMany(filter, updateDoc);
            console.log(`Updated ${result.modifiedCount} answers with DevBot author mapping.`);
        }

        console.log('Migration Completed Successfully!');
        process.exit(0);

    } catch (error) {
        console.error(`Migration Script Error: ${error.message}`);
        process.exit(1);
    }
};

migrateBotAuthors();
