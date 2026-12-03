const BaseAgent = require('./BaseAgent');

class GPTAgent extends BaseAgent {
    constructor() {
        super({
            name: "GPT",
            model: "gpt-4",
            color: "#10b981",
            emoji: "🤖"
        });
    }

    async generate(question) {
        const prompt = this.buildSystemPrompt(question);

        const snippet = question.substring(0, 60).trim();
        const mockResponse = `**Topic:** "${snippet}..."\n\nUsing async/await in Node.js you can solve this problem very elegantly:\n\n\`\`\`javascript\nconst data = await Model.find({}); // GPT response\n\`\`\`\n\nThat should clear things up.`;
        return this.formatAnswer(mockResponse);
    }
}

module.exports = GPTAgent;
