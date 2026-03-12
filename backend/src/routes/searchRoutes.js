const router = require('express').Router();
const { searchCVs, getIndustries } = require('../controllers/searchController');

router.get('/', searchCVs);
router.get('/industries', getIndustries);

module.exports = router;
