const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const verifyToken = require('../middleware/auth');
const isAdmin = require('../middleware/admin');

// All endpoints in this router require token and admin verification
router.use(verifyToken, isAdmin);

router.get('/biodata', adminController.getAllBiodata);
router.get('/biodata/:id', adminController.getBiodataDetail);
router.put('/biodata/:id', adminController.updateBiodata);
router.delete('/biodata/:id', adminController.deleteBiodata);

module.exports = router;
