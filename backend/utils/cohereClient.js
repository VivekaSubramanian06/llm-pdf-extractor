const { CohereClient } = require("cohere-ai");

const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY,
});

const MODEL = process.env.COHERE_MODEL || "command-r";

/**
 * Send a prompt to Cohere and get a response
 */
async function queryCohere(prompt, preamble = "") {
  try {
    const response = await cohere.chat({
      model: MODEL,
      message: prompt,
      preamble: preamble || undefined,
    });
    return response.text;
  } catch (error) {
    if (error.status === 401) {
      throw new Error("Invalid Cohere API key. Check your COHERE_API_KEY in .env");
    }
    if (error.status === 429) {
      throw new Error("Cohere rate limit reached. Please wait a moment and try again.");
    }
    throw new Error(`Cohere API Error: ${error.message}`);
  }
}

/**
 * Generate a summary of the PDF text
 */
async function generateSummary(text) {
  const truncated = text.substring(0, 4000);
  const prompt = `Please provide a concise summary (3-5 sentences) of the following document:\n\n${truncated}`;
  const preamble = "You are a document analysis assistant. Summarize documents clearly and concisely.";
  return await queryCohere(prompt, preamble);
}

/**
 * Extract keywords from text
 */
async function extractKeywords(text) {
  const truncated = text.substring(0, 3000);
  const prompt = `Extract the 10 most important keywords or key phrases from this document. Return ONLY a comma-separated list of keywords, nothing else:\n\n${truncated}`;
  const preamble = "You are a keyword extraction assistant. Return only comma-separated keywords, no explanation.";
  const result = await queryCohere(prompt, preamble);
  return result
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k.length > 0)
    .slice(0, 10);
}

/**
 * Answer a question based on document context
 */
async function answerQuestion(question, documentText) {
  const context = documentText.substring(0, 6000);
  const prompt = `Based on the following document content, answer this question: "${question}"\n\nDocument Content:\n${context}\n\nIf the answer is not found in the document, clearly say so.`;
  const preamble =
    "You are a helpful document Q&A assistant. Answer questions based only on the provided document content. Be accurate and concise.";
  return await queryCohere(prompt, preamble);
}

/**
 * Check Cohere API connectivity
 */
async function checkCohereHealth() {
  try {
    if (!process.env.COHERE_API_KEY || process.env.COHERE_API_KEY === "your_cohere_api_key_here") {
      return { connected: false, model: MODEL, reason: "API key not set" };
    }
    // Lightweight check — list models
    await cohere.chat({
      model: MODEL,
      message: "ping",
      maxTokens: 5,
    });
    return { connected: true, model: MODEL };
  } catch (error) {
    return { connected: false, model: MODEL, reason: error.message };
  }
}

module.exports = {
  queryCohere,
  generateSummary,
  extractKeywords,
  answerQuestion,
  checkCohereHealth,
};
