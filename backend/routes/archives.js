const express = require('express');
const router = express.Router();
const { Archive, Contract, ApprovalRecord, PerformancePlan, PerformanceRecord } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

const generateArchiveNo = () => {
  const date = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `GD-${date}-${random}`;
};

router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status, keyword, startDate, endDate } = req.query;
    
    const where = {};
    if (status) where.status = status;
    if (keyword) {
      where[Op.or] = [
        { archiveNo: { [Op.like]: `%${keyword}%` } },
        { contractNo: { [Op.like]: `%${keyword}%` } },
        { title: { [Op.like]: `%${keyword}%` } },
        { partyA: { [Op.like]: `%${keyword}%` } },
        { partyB: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (startDate) where.archiveTime = { [Op.gte]: new Date(startDate) };
    if (endDate) where.archiveTime = { ...where.archiveTime, [Op.lte]: new Date(endDate) };

    const { count, rows } = await Archive.findAndCountAll({
      where,
      order: [['archiveTime', 'DESC']],
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize)
    });

    res.json({
      success: true,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(count / parseInt(pageSize))
      }
    });
  } catch (error) {
    console.error('获取归档列表失败:', error);
    res.status(500).json({ success: false, message: '获取归档列表失败', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const archive = await Archive.findByPk(id, {
      include: [
        { model: Contract, as: 'contract' }
      ]
    });

    if (!archive) {
      return res.status(404).json({ success: false, message: '归档不存在' });
    }

    const approvals = await ApprovalRecord.findAll({
      where: { contractId: archive.contractId },
      order: [['actionTime', 'ASC']]
    });

    const performancePlans = await PerformancePlan.findAll({
      where: { contractId: archive.contractId },
      order: [['plannedDate', 'ASC']]
    });

    const performanceRecords = await PerformanceRecord.findAll({
      where: { contractId: archive.contractId },
      order: [['recordDate', 'DESC']]
    });

    res.json({ 
      success: true, 
      data: {
        archive,
        approvals,
        performancePlans,
        performanceRecords
      }
    });
  } catch (error) {
    console.error('获取归档详情失败:', error);
    res.status(500).json({ success: false, message: '获取归档详情失败', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { contractId, archivedBy, remark } = req.body;

    if (!contractId) {
      return res.status(400).json({ success: false, message: '合同ID不能为空' });
    }

    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    const existingArchive = await Archive.findOne({ where: { contractId, status: 'archived' } });
    if (existingArchive) {
      return res.status(400).json({ success: false, message: '该合同已归档' });
    }

    const archive = await Archive.create({
      contractId,
      archiveNo: generateArchiveNo(),
      contractNo: contract.contractNo,
      title: contract.title,
      category: contract.templateName || '其他',
      partyA: contract.partyA,
      partyB: contract.partyB,
      amount: contract.amount,
      startDate: contract.startDate,
      endDate: contract.endDate,
      status: 'archived',
      content: contract.content,
      variables: contract.variables,
      performanceProgress: contract.performanceProgress,
      performanceAmount: contract.performanceAmount,
      originalStatus: contract.status,
      archiveTime: new Date(),
      archivedBy: archivedBy || '当前用户',
      remark
    });

    await contract.update({ status: 'archived' });

    res.json({ success: true, data: archive, message: '合同归档成功' });
  } catch (error) {
    console.error('归档合同失败:', error);
    res.status(500).json({ success: false, message: '归档合同失败', error: error.message });
  }
});

router.post('/:id/restore', async (req, res) => {
  try {
    const { id } = req.params;
    const { restoredBy } = req.body;

    const archive = await Archive.findByPk(id);
    if (!archive) {
      return res.status(404).json({ success: false, message: '归档不存在' });
    }

    if (archive.status !== 'archived') {
      return res.status(400).json({ success: false, message: '该归档已恢复或状态异常' });
    }

    const contract = await Contract.findByPk(archive.contractId);
    if (!contract) {
      return res.status(404).json({ success: false, message: '关联合同不存在' });
    }

    await archive.update({
      status: 'restored',
      restoreTime: new Date(),
      restoredBy: restoredBy || '当前用户'
    });

    const restoreStatus = archive.originalStatus === 'archived' ? 'completed' : archive.originalStatus;
    await contract.update({ status: restoreStatus });

    res.json({ success: true, message: '合同恢复成功' });
  } catch (error) {
    console.error('恢复归档失败:', error);
    res.status(500).json({ success: false, message: '恢复归档失败', error: error.message });
  }
});

module.exports = router;
