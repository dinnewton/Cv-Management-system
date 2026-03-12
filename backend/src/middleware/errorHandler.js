const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  if (err.message === 'Only PDF and DOCX files are allowed') {
    return res.status(400).json({ message: err.message });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'File size must be under 10MB' });
  }

  res.status(500).json({ message: err.message || 'Server error' });
};

module.exports = errorHandler;
