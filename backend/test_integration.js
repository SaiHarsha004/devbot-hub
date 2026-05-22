const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./src/models/User');
const { signToken } = require('./src/utils/jwt');
const connectDB = require('./src/config/db');
require('dotenv').config();

const runTest = async () => {
    try {
        console.log("--- Starting Day 12 Integration Test ---");
        
        await connectDB();

        // 1. Create a mock user
        const mockUser = await User.findOneAndUpdate(
            { email: "testbot@devbot.com" },
            { username: "TestBotUser", password: "password123" },
            { upsert: true, new: true, runValidators: false }
        );

        // 2. Generate token
        const token = signToken(mockUser._id);
        
        // 3. Fire HTTP POST request to local server
        console.log("Sending POST /api/questions request...");
        
        const response = await axios.post('http://localhost:5000/api/questions', {
            title: "How do I reverse a string in JavaScript?",
            content: "What is the best way to reverse a string in JS? Should I use built in methods or a loop?",
            tags: ["javascript", "arrays"]
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        console.log("Response Received:", response.data);

        // Wait 3 seconds to let the fire-and-forget background Bots execute processing
        console.log("Waiting 3 seconds for background bots to execute...");
        await new Promise(resolve => setTimeout(resolve, 3000));

        console.log("\n--- Validating Database ---");
        const Question = require('./src/models/Question');
        const Answer = require('./src/models/Answer');
        
        const q = await Question.findById(response.data.data._id);
        console.log(`Question Status: ${q.status}`);
        console.log(`Question botsTriggered: ${q.botsTriggered}`);
        console.log(`Question Answer Count: ${q.answerCount}\n`);

        const answers = await Answer.find({ question: q._id });
        console.log(`Found ${answers.length} bot answers in database:`);
        
        answers.forEach(ans => {
            console.log(`- Bot: ${ans.botName} | Accepted: ${ans.isAccepted}`);
        });

        console.log("\nIntegration Test Complete!");
        process.exit(0);

    } catch (error) {
        console.error("Integration Test Error:", error.response ? error.response.data : error.message);
        process.exit(1);
    }
};

runTest();
