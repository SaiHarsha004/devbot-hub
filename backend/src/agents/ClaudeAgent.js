const BaseAgent = require('./BaseAgent');

class ClaudeAgent extends BaseAgent {
    constructor() {
        super({
            name: "Claude",
            model: "claude-3",
            color: "#7c3aed",
            emoji: "🧠"
        });
    }

    async generate(question) {
        const prompt = this.buildSystemPrompt(question);

        if (process.env.ANTHROPIC_API_KEY) {
            // Placeholder: Call Anthropic API logic
        }

        const snippet = question.substring(0, 60).trim();
        const mockResponse = `**Topic:** "${snippet}..."\n\nHere is a possible solution regarding your question:\n\n\`\`\`javascript\napp.get('/api', (req, res) => res.json({ success: true, agent: 'Claude' }));\n\`\`\`\n\nHope that helps!`;
        return this.formatAnswer(mockResponse);
    }
}

module.exports = ClaudeAgent;
