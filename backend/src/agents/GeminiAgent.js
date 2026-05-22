const BaseAgent = require('./BaseAgent');

class GeminiAgent extends BaseAgent {
    constructor() {
        super({
            name: "Gemini",
            model: "gemini-pro",
            color: "#0ea5e9",
            emoji: "✨"
        });
    }

    async generate(question) {
        const prompt = this.buildSystemPrompt(question);

        const mockResponse = `In response to: **"${question.substring(0, 50)}..."**\n\nTo implement this feature you can use Express middleware to intercept the network request natively. Excellent question!`;
        return this.formatAnswer(mockResponse);
    }
}

module.exports = GeminiAgent;
