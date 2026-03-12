const router = require('express').Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadCV, getAllCVs, deleteCV, downloadCV } = require('../controllers/cvController');
const { parseCV } = require('../controllers/parseController');

// Memory-only multer for parse (file never touches disk)
const memUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    cb(null, allowed.includes(file.mimetype));
  },
});

router.post('/parse', auth, memUpload.single('cv'), parseCV);  // AI parse
router.post('/upload', auth, upload.single('cv'), uploadCV);
router.get('/', auth, getAllCVs);
router.delete('/:id', auth, deleteCV);
router.get('/:id/download', downloadCV);

module.exports = router;
