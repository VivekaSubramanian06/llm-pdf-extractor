const express = require("express");
const router = express.Router();
const {
  askQuestion,
  getQueries,
  extractStructuredData,
} = require("../controllers/queryController");

router.post("/:id/ask", askQuestion);
router.get("/:id/history", getQueries);
router.post("/:id/extract", extractStructuredData);

module.exports = router;
