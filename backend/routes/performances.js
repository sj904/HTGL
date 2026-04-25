const express = require('express');
const router = express.Router();
const { PerformancePlan, PerformanceRecord, Contract } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

const generatePlanNo = () => {
  const date = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `JH-${date}-${random}`;
};

const generateRecordNo = () => {
  const date = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `JL-${date}-${random}`;
};

const updateContractPerformance = async (contractId) => {
  const contract = await Contract.findByPk(contractId);
  if (!contract) return;

  const plans = await PerformancePlan.findAll({
    where: { contractId, status: { [Op.not]: 'cancelled' } }
  });

  const records = await PerformanceRecord.findAll({
    where: { contractId }
  });

  if (plans.length === 0) {
    const totalAmount = contract.amount || 0;
    const performanceAmount = records.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
    const progress = totalAmount > 0 ? Math.min(100, Math.round((performanceAmount / totalAmount) * 100)) : 0;

    await contract.update({
      performanceProgress: progress,
      performanceAmount: performanceAmount
    });
  } else {
    const totalPlannedAmount = plans.reduce((sum, p) => sum + parseFloat(p.plannedAmount || 0), 0);
    const totalProgress = plans.reduce((sum, p) => sum + p.progress, 0);
    const avgProgress = plans.length > 0 ? Math.round(totalProgress / plans.length) : 0;
    
    const actualAmount = records.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);

    await contract.update({
      performanceProgress: avgProgress,
      performanceAmount: actualAmount
    });
  }
};

router.get('/plans', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, contractId, status } = req.query;
    
    const where = {};
    if (contractId) where.contractId = contractId;
    if (status) where.status = status;

    const { count, rows } = await PerformancePlan.findAndCountAll({
      where,
      order: [['plannedDate', 'ASC']],
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize),
      include: [
        { model: Contract, as: 'contract', attributes: ['id', 'contractNo', 'title', 'partyA', 'partyB', 'amount'] }
      ]
    });

    res.json({
      success: true,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取履约计划列表失败:', error);
    res.status(500).json({ success: false, message: '获取履约计划列表失败', error: error.message });
  }
});

router.get('/plans/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const plan = await PerformancePlan.findByPk(id, {
      include: [
        { model: Contract, as: 'contract' },
        { model: PerformanceRecord, as: 'records', order: [['createdAt', 'DESC']] }
      ]
    });

    if (!plan) {
      return res.status(404).json({ success: false, message: '履约计划不存在' });
    }

    res.json({ success: true, data: plan });
  } catch (error) {
    console.error('获取履约计划详情失败:', error);
    res.status(500).json({ success: false, message: '获取履约计划详情失败', error: error.message });
  }
});

router.post('/plans', async (req, res) => {
  try {
    const { contractId, title, description, plannedDate, plannedAmount, createdBy } = req.body;

    if (!contractId || !title) {
      return res.status(400).json({ success: false, message: '合同ID和计划标题不能为空' });
    }

    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    if (contract.status !== 'approved' && contract.status !== 'performing') {
      return res.status(400).json({ success: false, message: '只能为已审批或履约中的合同创建履约计划' });
    }

    const plan = await PerformancePlan.create({
      contractId,
      planNo: generatePlanNo(),
      title,
      description,
      plannedDate: plannedDate ? new Date(plannedDate) : new Date(),
      plannedAmount: plannedAmount || 0,
      progress: 0,
      status: 'pending',
      createdBy
    });

    if (contract.status === 'approved') {
      await contract.update({ status: 'performing' });
    }

    res.json({ success: true, data: plan, message: '履约计划创建成功' });
  } catch (error) {
    console.error('创建履约计划失败:', error);
    res.status(500).json({ success: false, message: '创建履约计划失败', error: error.message });
  }
});

router.put('/plans/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, plannedDate, plannedAmount, status, progress, actualDate, actualAmount } = req.body;

    const plan = await PerformancePlan.findByPk(id);
    if (!plan) {
      return res.status(404).json({ success: false, message: '履约计划不存在' });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (plannedDate) updateData.plannedDate = new Date(plannedDate);
    if (plannedAmount !== undefined) updateData.plannedAmount = plannedAmount;
    if (status) updateData.status = status;
    if (progress !== undefined) updateData.progress = Math.min(100, Math.max(0, progress));
    if (actualDate) updateData.actualDate = new Date(actualDate);
    if (actualAmount !== undefined) updateData.actualAmount = actualAmount;

    await plan.update(updateData);

    await updateContractPerformance(plan.contractId);

    res.json({ success: true, data: plan, message: '履约计划更新成功' });
  } catch (error) {
    console.error('更新履约计划失败:', error);
    res.status(500).json({ success: false, message: '更新履约计划失败', error: error.message });
  }
});

router.get('/records', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, contractId, planId, type } = req.query;
    
    const where = {};
    if (contractId) where.contractId = contractId;
    if (planId) where.planId = planId;
    if (type) where.type = type;

    const { count, rows } = await PerformanceRecord.findAndCountAll({
      where,
      order: [['recordDate', 'DESC']],
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize),
      include: [
        { model: Contract, as: 'contract', attributes: ['id', 'contractNo', 'title'] },
        { model: PerformancePlan, as: 'plan', attributes: ['id', 'planNo', 'title'] }
      ]
    });

    res.json({
      success: true,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('获取履约记录列表失败:', error);
    res.status(500).json({ success: false, message: '获取履约记录列表失败', error: error.message });
  }
});

router.post('/records', async (req, res) => {
  try {
    const { contractId, planId, title, description, recordDate, amount, progressUpdate, type, createdBy } = req.body;

    if (!contractId || !title) {
      return res.status(400).json({ success: false, message: '合同ID和记录标题不能为空' });
    }

    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    const record = await PerformanceRecord.create({
      contractId,
      planId,
      recordNo: generateRecordNo(),
      title,
      description,
      recordDate: recordDate ? new Date(recordDate) : new Date(),
      amount: amount || 0,
      progressUpdate: progressUpdate || 0,
      type: type || 'other',
      createdBy
    });

    if (planId) {
      const plan = await PerformancePlan.findByPk(planId);
      if (plan) {
        const newProgress = Math.min(100, plan.progress + (progressUpdate || 0));
        const newStatus = newProgress >= 100 ? 'completed' : (newProgress > 0 ? 'in_progress' : 'pending');
        await plan.update({
          progress: newProgress,
          status: newStatus,
          actualAmount: plan.actualAmount + (amount || 0),
          actualDate: newProgress >= 100 ? new Date() : plan.actualDate
        });
      }
    }

    await updateContractPerformance(contractId);

    res.json({ success: true, data: record, message: '履约记录创建成功' });
  } catch (error) {
    console.error('创建履约记录失败:', error);
    res.status(500).json({ success: false, message: '创建履约记录失败', error: error.message });
  }
});

module.exports = router;
