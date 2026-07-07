const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const PDFDocument = require("../models/PDFDocument");
const {
  generateSummary,
  extractKeywords,
  checkCohereHealth,
} = require("../utils/cohereClient");

const uploadPDF = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No PDF file uploaded" });
  }

  const { path: filePath, originalname, size } = req.file;
  const dataBuffer = fs.readFileSync(filePath);
  const pdfData = await pdfParse(dataBuffer);
  const extractedText = pdfData.text;
  const pageCount = pdfData.numpages;

  if (!extractedText || extractedText.trim().length === 0) {
    fs.unlinkSync(filePath);
    return res.status(400).json({
      success: false,
      message: "Could not extract text. The PDF may be image-based or scanned.",
    });
  }

  const doc = await PDFDocument.create({
    filename: req.file.filename,
    originalName: originalname,
    fileSize: size,
    pageCount,
    extractedText,
    status: "processing",
  });

  res.status(201).json({
    success: true,
    message: "PDF uploaded! Cohere AI is analyzing it in the background...",
    document: {
      _id: doc._id,
      originalName: doc.originalName,
      pageCount: doc.pageCount,
      fileSize: doc.fileSize,
      status: doc.status,
    },
  });

  try {
    const [summary, keywords] = await Promise.all([
      generateSummary(extractedText),
      extractKeywords(extractedText),
    ]);
    await PDFDocument.findByIdAndUpdate(doc._id, { summary, keywords, status: "ready" });
    console.log(`✅ Cohere analysis complete: ${originalname}`);
  } catch (err) {
    console.error("❌ Cohere error:", err.message);
    await PDFDocument.findByIdAndUpdate(doc._id, {
      status: "error",
      summary: "AI analysis failed: " + err.message,
    });
  }
};

const getAllDocuments = async (req, res) => {
  const documents = await PDFDocument.find({}, { extractedText: 0, queries: 0 }).sort({ createdAt: -1 });
  res.json({ success: true, documents });
};

const getDocument = async (req, res) => {
  const doc = await PDFDocument.findById(req.params.id);
  if (!doc) return res.status(404).json({ success: false, message: "Document not found" });
  res.json({ success: true, document: doc });
};

const deleteDocument = async (req, res) => {
  const doc = await PDFDocument.findById(req.params.id);
  if (!doc) return res.status(404).json({ success: false, message: "Document not found" });
  const filePath = path.join(__dirname, "../uploads", doc.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  await PDFDocument.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Document deleted successfully" });
};

const getCohereStatus = async (req, res) => {
  const status = await checkCohereHealth();
  res.json({ success: true, ...status });
};

module.exports = { uploadPDF, getAllDocuments, getDocument, deleteDocument, getCohereStatus };
