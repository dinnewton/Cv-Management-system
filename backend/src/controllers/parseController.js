const Anthropic = require('@anthropic-ai/sdk');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { INDUSTRIES } = require('../models/CV');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function extractText(buffer, mimetype) {
  if (mimetype === 'application/pdf') {
    const result = await pdfParse(buffer);
    return result.text;
  } else {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
}

// POST /api/cvs/parse
const parseCV = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file provided' });

    const text = await extractText(req.file.buffer, req.file.mimetype);

    if (!text || text.trim().length < 50) {
      return res.status(422).json({ message: 'Could not extract readable text from this file' });
    }

    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: `Extract the following fields from this CV/resume and return ONLY valid JSON — no explanation, no markdown:

{
  "candidateName": "full name of the candidate",
  "email": "email address or empty string",
  "industry": "one of: ${INDUSTRIES.join(', ')}",
  "experienceYears": <number of years of professional experience, or null>,
  "skills": ["up to 10 key skills"],
  "summary": "1-2 sentence professional summary"
}

CV TEXT:
${text.slice(0, 8000)}`,
      }],
    });

    const raw = response.content[0].text.trim()
      .replace(/^```json\n?/, '').replace(/\n?```$/, ''); // strip markdown if any

    const parsed = JSON.parse(raw);

    // Sanitize
    if (!INDUSTRIES.includes(parsed.industry)) parsed.industry = 'Other';
    if (!Array.isArray(parsed.skills)) parsed.skills = [];

    res.json(parsed);
  } catch (err) {
    if (err instanceof SyntaxError) {
      return res.status(502).json({ message: 'Could not parse AI response. Try again.' });
    }
    next(err);
  }
};

module.exports = { parseCV };
