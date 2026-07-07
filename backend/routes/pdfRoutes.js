const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const {
  uploadPDF,
  getAllDocuments,
  getDocument,
  deleteDocument,
  getCohereStatus,
} = require("../controllers/pdfController");

router.get("/status/cohere", getCohereStatus);
router.post("/upload", upload.single("pdf"), uploadPDF);
router.get("/", getAllDocuments);
router.get("/:id", getDocument);
router.delete("/:id", deleteDocument);

module.exports = router;
