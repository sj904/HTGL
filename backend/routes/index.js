const express = require('express');
const router = express.Router();

const contractRoutes = require('./contracts');
const templateRoutes = require('./templates');
const approvalRoutes = require('./approvals');
const performanceRoutes = require('./performances');
const archiveRoutes = require('./archives');
const exportRoutes = require('./exports');

router.use('/contracts', contractRoutes);
router.use('/templates', templateRoutes);
router.use('/approvals', approvalRoutes);
router.use('/performances', performanceRoutes);
router.use('/archives', archiveRoutes);
router.use('/exports', exportRoutes);

module.exports = router;
