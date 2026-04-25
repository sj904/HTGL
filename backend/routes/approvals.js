const express = require('express');
const router = express.Router();
const { Approval, ApprovalRecord, Contract } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

const generateApprovalNo = () => {
  const date = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `SP-${date}-${random}`;
};

router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status, contractId, approver, submitter } = req.query;
    
    const where = {};
    if (status) where.status = status;
    if (contractId) where.contractId = contractId;
    if (approver) where.currentApprover = approver;
    if (submitter) where.submitter = submitter;

    const { count, rows } = await Approval.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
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
    console.error('获取审批列表失败:', error);
    res.status(500).json({ success: false, message: '获取审批列表失败', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const approval = await Approval.findByPk(id, {
      include: [
        { model: Contract, as: 'contract' },
        { model: ApprovalRecord, as: 'records', order: [['actionTime', 'ASC']] }
      ]
    });

    if (!approval) {
      return res.status(404).json({ success: false, message: '审批不存在' });
    }

    res.json({ success: true, data: approval });
  } catch (error) {
    console.error('获取审批详情失败:', error);
    res.status(500).json({ success: false, message: '获取审批详情失败', error: error.message });
  }
});

router.post('/submit', async (req, res) => {
  try {
    const { contractId, title, submitter, totalSteps = 3, remark } = req.body;

    if (!contractId) {
      return res.status(400).json({ success: false, message: '合同ID不能为空' });
    }

    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    if (contract.status !== 'draft') {
      return res.status(400).json({ success: false, message: '只能提交草稿状态的合同' });
    }

    const approval = await Approval.create({
      contractId,
      approvalNo: generateApprovalNo(),
      title: title || `审批：${contract.title}`,
      step: 1,
      totalSteps,
      status: 'approving',
      currentApprover: '审批人1',
      nextApprover: totalSteps > 1 ? '审批人2' : null,
      submitter: submitter || '当前用户',
      remark
    });

    await ApprovalRecord.create({
      approvalId: approval.id,
      contractId,
      step: 0,
      approver: submitter || '当前用户',
      action: 'submit',
      comment: remark || '提交审批',
      actionTime: new Date()
    });

    await contract.update({ status: 'pending_approval' });

    res.json({ success: true, data: approval, message: '审批提交成功' });
  } catch (error) {
    console.error('提交审批失败:', error);
    res.status(500).json({ success: false, message: '提交审批失败', error: error.message });
  }
});

router.post('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { approver, comment } = req.body;

    const approval = await Approval.findByPk(id);
    if (!approval) {
      return res.status(404).json({ success: false, message: '审批不存在' });
    }

    if (approval.status !== 'approving') {
      return res.status(400).json({ success: false, message: '审批已完成或已拒绝' });
    }

    const contract = await Contract.findByPk(approval.contractId);

    const nextStep = approval.step + 1;
    let newStatus = 'approving';
    let completedTime = null;

    if (nextStep > approval.totalSteps) {
      newStatus = 'approved';
      completedTime = new Date();
      await contract.update({ status: 'approved' });
    }

    await ApprovalRecord.create({
      approvalId: approval.id,
      contractId: approval.contractId,
      step: approval.step,
      approver: approver || '当前审批人',
      action: 'approve',
      comment: comment || '同意',
      actionTime: new Date()
    });

    await approval.update({
      step: nextStep,
      status: newStatus,
      currentApprover: newStatus === 'approved' ? null : `审批人${nextStep}`,
      nextApprover: nextStep + 1 <= approval.totalSteps ? `审批人${nextStep + 1}` : null,
      completedTime
    });

    const updatedApproval = await Approval.findByPk(id, {
      include: [
        { model: Contract, as: 'contract' },
        { model: ApprovalRecord, as: 'records', order: [['actionTime', 'ASC']] }
      ]
    });

    res.json({ 
      success: true, 
      data: updatedApproval, 
      message: newStatus === 'approved' ? '审批通过，合同已生效' : `已通过第${approval.step}步审批` 
    });
  } catch (error) {
    console.error('审批通过失败:', error);
    res.status(500).json({ success: false, message: '审批通过失败', error: error.message });
  }
});

router.post('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { approver, comment } = req.body;

    const approval = await Approval.findByPk(id);
    if (!approval) {
      return res.status(404).json({ success: false, message: '审批不存在' });
    }

    if (approval.status !== 'approving') {
      return res.status(400).json({ success: false, message: '审批已完成或已拒绝' });
    }

    const contract = await Contract.findByPk(approval.contractId);

    await ApprovalRecord.create({
      approvalId: approval.id,
      contractId: approval.contractId,
      step: approval.step,
      approver: approver || '当前审批人',
      action: 'reject',
      comment: comment || '拒绝',
      actionTime: new Date()
    });

    await approval.update({
      status: 'rejected',
      completedTime: new Date()
    });

    await contract.update({ status: 'rejected' });

    const updatedApproval = await Approval.findByPk(id, {
      include: [
        { model: Contract, as: 'contract' },
        { model: ApprovalRecord, as: 'records', order: [['actionTime', 'ASC']] }
      ]
    });

    res.json({ success: true, data: updatedApproval, message: '审批已拒绝，合同已退回' });
  } catch (error) {
    console.error('审批拒绝失败:', error);
    res.status(500).json({ success: false, message: '审批拒绝失败', error: error.message });
  }
});

module.exports = router;
