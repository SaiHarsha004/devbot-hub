const { buildBaseSystemPrompt } = require('./prompts/system.prompt');

class BaseAgent {
    constructor({ name, model, color, emoji }) {
        if (new.target === BaseAgent) {
            throw new TypeError("Cannot construct BaseAgent abstract instances directly");
        }
        this.name = name;
        this.model = model;
        this.color = color;
        this.emoji = emoji;
    }

    /**
     * Generate the system prompt using the base prompt builder
     * @param {string} question - The user's question content
     * @returns {string} The formatted system prompt
     */
    buildSystemPrompt(question) {
        return buildBaseSystemPrompt(question);
    }

    /**
     * Format an AI text response into a structured DevBot Hub Answer object format
     * @param {string} response - The raw generated text from the AI API
     * @returns {Object} Structured answer object ready for DB insertion
     */
    formatAnswer(response) {
        return {
            type: "bot",
            botName: this.name,
            body: response,
            botConfidence: 0.9 // Placeholder confidence score
        };
    }

    /**
     * Abstract method that must be implemented by concrete classes like ClaudeAgent
     * @param {string} question - The query to generate an answer for
     * @returns {Promise<Object>} The formatted answer object
     */
    async generate(question) {
        // Placeholder implementation for abstract base
        const placeholderText = `AI answer coming soon from ${this.name} (${this.model}).`;
        return this.formatAnswer(placeholderText);
    }
}

module.exports = BaseAgent;
