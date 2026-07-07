const mongoose = require("mongoose");

const QuerySchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const PDFDocumentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    pageCount: { type: Number, default: 0 },
    extractedText: { type: String, required: true },
    summary: { type: String, default: "" },
    keywords: [{ type: String }],
    queries: [QuerySchema],
    status: {
      type: String,
      enum: ["processing", "ready", "error"],
      default: "processing",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PDFDocument", PDFDocumentSchema);
