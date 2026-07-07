const PDFDocument = require("../models/PDFDocument");
const { answerQuestion, queryCohere } = require("../utils/cohereClient");

// Ask a question about a document
const askQuestion = async (req, res) => {
  const { id } = req.params;
  const { question } = req.body;

  if (!question || question.trim().length === 0) {
    return res.status(400).json({ success: false, message: "Question is required" });
  }

  const doc = await PDFDocument.findById(id);
  if (!doc) return res.status(404).json({ success: false, message: "Document not found" });

  if (doc.status === "processing") {
    return res.status(400).json({
      success: false,
      message: "Document is still being processed. Please wait.",
    });
  }

  const answer = await answerQuestion(question, doc.extractedText);

  doc.queries.push({ question, answer });
  await doc.save();

  res.json({ success: true, question, answer, documentId: id });
};

// Get Q&A history for a document
const getQueries = async (req, res) => {
  const doc = await PDFDocument.findById(req.params.id, { queries: 1, originalName: 1 });
  if (!doc) return res.status(404).json({ success: false, message: "Document not found" });

  res.json({
    success: true,
    documentName: doc.originalName,
    queries: [...doc.queries].reverse(),
  });
};

// Extract structured data from PDF
const extractStructuredData = async (req, res) => {
  const { id } = req.params;
  const { extractionType, customPrompt } = req.body;

  const doc = await PDFDocument.findById(id);
  if (!doc) return res.status(404).json({ success: false, message: "Document not found" });

  const context = doc.extractedText.substring(0, 5000);

  const prompt =
    customPrompt ||
    `Extract all ${extractionType.replace("_", " ")} from the following document. ` +
    `Return as a JSON array only. No explanation, no markdown fences:\n\n${context}`;

  const preamble = "You are a data extraction assistant. Return only valid JSON arrays, no explanations.";
  const result = await queryCohere(prompt, preamble);

  res.json({ success: true, extractionType, rawResult: result, documentId: id });
};

module.exports = { askQuestion, getQueries, extractStructuredData };
