const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const store = require('../config/db');

const UPLOADS_DIR = path.join(__dirname, '../../uploads');

// POST /api/cvs/upload
const uploadCV = (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const { candidateName, email, industry, skills, experienceYears, summary } = req.body;
    if (!candidateName || !industry) {
      return res.status(400).json({ message: 'Candidate name and industry are required' });
    }

    const skillsArray = skills
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const cv = {
      _id: uuidv4(),
      candidateName,
      email: email || '',
      industry,
      skills: skillsArray,
      experienceYears: experienceYears ? Number(experienceYears) : undefined,
      summary: summary || '',
      fileKey: req.file.filename,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      uploadedBy: req.admin.username,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    store.cvs.push(cv);
    res.status(201).json(cv);
  } catch (err) {
    next(err);
  }
};

// GET /api/cvs  (admin)
const getAllCVs = (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);

  const active = store.cvs.filter((c) => c.isActive).reverse();
  const total = active.length;
  const cvs = active.slice((page - 1) * limit, page * limit);

  res.json({ cvs, total, page, pages: Math.ceil(total / limit) || 1 });
};

// DELETE /api/cvs/:id
const deleteCV = (req, res) => {
  const cv = store.cvs.find((c) => c._id === req.params.id && c.isActive);
  if (!cv) return res.status(404).json({ message: 'CV not found' });

  const filePath = path.join(UPLOADS_DIR, cv.fileKey);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  cv.isActive = false;

  res.json({ message: 'CV deleted successfully' });
};

// GET /api/cvs/:id/download
const downloadCV = (req, res) => {
  const cv = store.cvs.find((c) => c._id === req.params.id && c.isActive);
  if (!cv) return res.status(404).json({ message: 'CV not found' });

  const filePath = path.join(UPLOADS_DIR, cv.fileKey);
  if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found on disk' });

  res.setHeader('Content-Disposition', `attachment; filename="${cv.fileName}"`);
  res.setHeader('Content-Type', cv.fileType);
  fs.createReadStream(filePath).pipe(res);
};

module.exports = { uploadCV, getAllCVs, deleteCV, downloadCV };
