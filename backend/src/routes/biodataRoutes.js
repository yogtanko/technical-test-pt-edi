const express = require('express');
const router = express.Router();
const biodataController = require('../controllers/biodataController');
const verifyToken = require('../middleware/auth');

// Both routes require verifyToken (user is logged in)
router.use(verifyToken);

router.get('/', biodataController.getUserBiodata);
router.post('/', biodataController.saveUserBiodata);

module.exports = router;
