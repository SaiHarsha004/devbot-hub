const ClaudeAgent = require('./src/agents/ClaudeAgent');
const GPTAgent = require('./src/agents/GPTAgent');
const GeminiAgent = require('./src/agents/GeminiAgent');
const CriticAgent = require('./src/agents/CriticAgent');

const runTests = async () => {
    console.log("--- Initializing Agents ---");
    const claude = new ClaudeAgent();
    const gpt = new GPTAgent();
    const gemini = new GeminiAgent();
    const critic = new CriticAgent();

    console.log("--- Agents Initialized Successfully! ---\n");
    const testQuestion = "How do I filter an array of objects in JavaScript?";
    
    console.log("-> Testing Claude...");
    const claudeAns = await claude.generate(testQuestion);
    console.log(claudeAns);

    console.log("\n-> Testing GPT...");
    const gptAns = await gpt.generate(testQuestion);
    console.log(gptAns);

    console.log("\n-> Testing Gemini...");
    const geminiAns = await gemini.generate(testQuestion);
    console.log(geminiAns);

    console.log("\n--- Testing CriticAgent ---");
    const answersArray = [claudeAns, gptAns, geminiAns];
    const criticEvaluation = await critic.reviewAnswers(testQuestion, answersArray);
    console.log(JSON.stringify(criticEvaluation, null, 2));
    
    console.log("\nAll Agents verified dynamically! No Compilation Errors.");
};

runTests();
