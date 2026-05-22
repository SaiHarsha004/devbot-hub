/**
 * backend/scripts/populate_http.js
 * Script to automatically register a test user and post 10 high-quality developer questions
 * to the running Express API at http://localhost:5000.
 */

const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

const testUser = {
    username: 'dev_architect',
    email: 'architect@devbothub.io',
    password: 'SecurePassword123!'
};

const questions = [
    {
        title: "How do I optimize rendering performance in Next.js 15 App Router?",
        content: "I am building a dashboard with multiple highly dynamic charts and grids in Next.js 15 App Router. The charts are client components, but the dashboard container is a server component. When navigating between dates, the entire component tree seems to re-evaluate, causing noticeable lags. How can I isolate updates to the client components and prevent unnecessary re-rendering of Server Components?",
        tags: ["nextjs", "react", "performance"]
    },
    {
        title: "What is the difference between HSL and LCH color spaces in modern CSS?",
        content: "Modern browsers now support OKLCH and LCH color spaces. I've been using HSL for dynamic color generation (like adjusting lightness mathematically), but I read that HSL is not perceptually uniform. Why does the human eye perceive HSL colors with the same 'lightness' value differently (e.g. yellow feels brighter than blue), and how does LCH/OKLCH solve this perceptual uniformity problem in CSS?",
        tags: ["css", "web-design", "ux"]
    },
    {
        title: "Express.js rate limiter and reverse proxy configuration on AWS ECS",
        content: "We are running an Express.js backend on AWS ECS behind an Application Load Balancer (ALB) and Cloudflare. We are using `express-rate-limit` in Node, but all requests are coming from the ALB's private IP address, causing the rate limiter to block everyone globally. What is the correct way to configure `trust proxy` in Express and secure headers to prevent IP spoofing?",
        tags: ["express", "security", "aws"]
    },
    {
        title: "Why does Jest throw 'ReferenceError: React is not defined' in React 19 / TypeScript 5 projects?",
        content: "After upgrading our project to React 19 and TS 5, our Jest unit tests started failing with `ReferenceError: React is not defined` even though our code compiles fine with the new JSX transform. We are using `ts-jest` for compilation. What changes do we need to make to `jest.config.js` or `tsconfig.json` to configure the JSX compiler option properly for Jest?",
        tags: ["jest", "react", "typescript"]
    },
    {
        title: "Implementing a transaction-safe stock inventory update in MongoDB with Mongoose",
        content: "I'm writing an e-commerce checkout backend in Express and MongoDB. Under heavy load, multiple users can buy the same product at the same time, leading to a race condition where we sell more items than we have in stock (overselling). Should I use MongoDB ACID Transactions, or can this be solved using atomic updates like `$inc` with conditions in Mongoose? What is the best practice?",
        tags: ["mongodb", "mongoose", "node"]
    },
    {
        title: "How to build a custom React hook for debouncing asynchronous API calls?",
        content: "I want to build a search-as-you-type input field. I need a custom hook `useDebounce` that accepts a value and a delay. However, I want to handle asynchronous API calls inside it, supporting abort controllers to cancel previous pending requests if the user types a new character before the previous fetch completes. How can I implement this in TypeScript safely?",
        tags: ["react", "typescript", "hooks"]
    },
    {
        title: "How do I secure JWT tokens in a Next.js App Router application?",
        content: "I am migrating a client-side React app to Next.js App Router. Previously, we stored the JWT token in `localStorage`. Now, we want to store it in `httpOnly` secure cookies to prevent XSS attacks. How do we access the JWT in both Server Components (using `cookies()`) and Client Components (via API route proxies or React Context)? What is the secure architecture?",
        tags: ["nextjs", "security", "jwt"]
    },
    {
        title: "Understanding state management: Zustand vs Redux Toolkit in 2026",
        content: "Our team is starting a new medium-sized SaaS application. We've always used Redux Toolkit, but many developers are recommending Zustand because it is lightweight and doesn't require boilerplate. What are the key architectural differences in terms of store structure, middle-wares, DevTools, and performance (rerender optimization) between Zustand and Redux Toolkit for complex state?",
        tags: ["zustand", "redux", "state-management"]
    },
    {
        title: "Express.js Global Error Handler is not catching async errors",
        content: "I have a standard global error handling middleware in Express. However, when an asynchronous controller (using `async/await`) throws an error (e.g. database query fails), the Express server crashes with an `UnhandledPromiseRejectionWarning` instead of calling my error handler. Why is this happening, and how do we resolve this in Express 5 vs Express 4?",
        tags: ["express", "node", "async"]
    },
    {
        title: "TailwindCSS v4: How to configure custom themes and fonts without tailwind.config.js?",
        content: "We are upgrading our UI project to the latest TailwindCSS version. We noticed that Tailwind v4 moves custom configurations from the JavaScript file `tailwind.config.js` into CSS variables via `@theme` directives directly in the main CSS file. How do we define custom gradients, brand colors, and import Google Fonts using this new CSS-first configuration method?",
        tags: ["css", "tailwind", "web-design"]
    }
];

async function seed() {
    try {
        console.log('--- DevBot Hub HTTP Seeder ---');
        let token = '';

        // 1. Try to register the user
        try {
            console.log(`Registering user: ${testUser.username}...`);
            const regRes = await axios.post(`${API_BASE}/auth/register`, testUser);
            token = regRes.data.token;
            console.log('Registration successful!');
        } catch (err) {
            if (err.response && err.response.data && err.response.data.message && err.response.data.message.includes('already exists')) {
                console.log('User already exists, logging in instead...');
                const loginRes = await axios.post(`${API_BASE}/auth/login`, {
                    email: testUser.email,
                    password: testUser.password
                });
                token = loginRes.data.token;
                console.log('Login successful!');
            } else {
                throw err;
            }
        }

        if (!token) {
            throw new Error('Failed to retrieve authentication token.');
        }

        console.log(`Successfully authenticated. Preparing to post ${questions.length} questions...`);

        // 2. Post each question sequentially
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            console.log(`\n[${i + 1}/${questions.length}] Posting: "${q.title}"...`);
            
            const res = await axios.post(`${API_BASE}/questions`, q, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log(`Successfully posted Question ID: ${res.data.data._id}`);
            // Wait 200ms to throttle
            await new Promise(resolve => setTimeout(resolve, 200));
        }

        console.log('\n--- Seeding Completed Successfully! ---');
        console.log(`10 developer questions are now active on the site.`);
    } catch (error) {
        console.error('\nSeeding failed:');
        if (error.response && error.response.data) {
            console.error(JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
    }
}

seed();
