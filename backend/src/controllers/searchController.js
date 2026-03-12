const store = require('../config/db');
const { INDUSTRIES } = require('../models/CV');

// GET /api/search?industry=Technology&q=python&page=1&limit=10
const searchCVs = (req, res) => {
  const { industry, q, page = 1, limit = 9 } = req.query;
  const pageNum = Math.max(1, parseInt(page));
  const pageLimit = Math.min(50, parseInt(limit));

  let results = store.cvs.filter((c) => c.isActive);

  if (industry && INDUSTRIES.includes(industry)) {
    results = results.filter((c) => c.industry === industry);
  }

  if (q && q.trim()) {
    const term = q.trim().toLowerCase();
    results = results.filter((c) => {
      return (
        c.candidateName.toLowerCase().includes(term) ||
        (c.summary || '').toLowerCase().includes(term) ||
        c.skills.some((s) => s.toLowerCase().includes(term))
      );
    });
  }

  results = results.reverse(); // newest first
  const total = results.length;
  const cvs = results.slice((pageNum - 1) * pageLimit, pageNum * pageLimit)
    .map(({ fileKey, ...rest }) => rest); // hide file path from public

  res.json({ cvs, total, page: pageNum, pages: Math.ceil(total / pageLimit) || 1 });
};

// GET /api/search/industries
const getIndustries = (req, res) => {
  res.json({ industries: INDUSTRIES });
};

module.exports = { searchCVs, getIndustries };
