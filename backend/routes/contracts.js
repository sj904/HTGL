const express = require('express');
const router = express.Router();
const { Contract, Template, ApprovalRecord, PerformancePlan, PerformanceRecord, Archive } = require('../models');
const { Op } = require('sequelize');
const handlebars = require('handlebars');
const moment = require('moment');

const generateContractNo = () => {
  const date = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `HT-${date}-${random}`;
};

router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status, keyword, startDate, endDate } = req.query;
    
    const where = {};
    if (status) where.status = status;
    if (keyword) {
      where[Op.or] = [
        { contractNo: { [Op.like]: `%${keyword}%` } },
        { title: { [Op.like]: `%${keyword}%` } },
        { partyA: { [Op.like]: `%${keyword}%` } },
        { partyB: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (startDate) where.createdAt = { [Op.gte]: new Date(startDate) };
    if (endDate) where.createdAt = { ...where.createdAt, [Op.lte]: new Date(endDate) };

    const { count, rows } = await Contract.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize),
      include: [
        { model: Template, as: 'template', attributes: ['id', 'name', 'category'] }
      ]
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
    console.error('获取合同列表失败:', error);
    res.status(500).json({ success: false, message: '获取合同列表失败', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const contract = await Contract.findByPk(id, {
      include: [
        { model: Template, as: 'template' },
        { model: ApprovalRecord, as: 'approvals', order: [['createdAt', 'DESC']] },
        { model: PerformancePlan, as: 'performancePlans', order: [['plannedDate', 'ASC']] },
        { model: PerformanceRecord, as: 'performanceRecords', order: [['createdAt', 'DESC']] },
        { model: Archive, as: 'archive' }
      ]
    });

    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    res.json({ success: true, data: contract });
  } catch (error) {
    console.error('获取合同详情失败:', error);
    res.status(500).json({ success: false, message: '获取合同详情失败', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { templateId, title, partyA, partyB, amount, startDate, endDate, variables, content, createdBy } = req.body;

    let template = null;
    let generatedContent = content;
    let templateVariables = variables || {};

    if (templateId) {
      template = await Template.findByPk(templateId);
      if (!template) {
        return res.status(400).json({ success: false, message: '模板不存在' });
      }

      if (!generatedContent) {
        const defaultVariables = {};
        if (template.variables && Array.isArray(template.variables)) {
          template.variables.forEach(v => {
            defaultVariables[v.name] = v.defaultValue || '';
          });
        }
        templateVariables = { ...defaultVariables, ...templateVariables };
        
        if (title) templateVariables.title = title;
        if (partyA) templateVariables.partyA = partyA;
        if (partyB) templateVariables.partyB = partyB;
        if (amount) templateVariables.amount = amount;
        if (startDate) templateVariables.startDate = moment(startDate).format('YYYY年MM月DD日');
        if (endDate) templateVariables.endDate = moment(endDate).format('YYYY年MM月DD日');
        templateVariables.contractDate = moment().format('YYYY年MM月DD日');

        try {
          const templateFn = handlebars.compile(template.content);
          generatedContent = templateFn(templateVariables);
        } catch (err) {
          console.error('模板编译失败:', err);
          generatedContent = template.content;
        }
      }
    }

    const contract = await Contract.create({
      contractNo: generateContractNo(),
      title: title || (template ? template.name : '新建合同'),
      templateId,
      templateName: template ? template.name : null,
      partyA: partyA || '请填写甲方',
      partyB: partyB || '请填写乙方',
      amount: amount || 0,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      status: 'draft',
      content: generatedContent,
      variables: templateVariables,
      performanceProgress: 0,
      performanceAmount: 0,
      createdBy
    });

    res.json({ success: true, data: contract, message: '合同创建成功' });
  } catch (error) {
    console.error('创建合同失败:', error);
    res.status(500).json({ success: false, message: '创建合同失败', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, partyA, partyB, amount, startDate, endDate, content, variables, status, updatedBy } = req.body;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (partyA) updateData.partyA = partyA;
    if (partyB) updateData.partyB = partyB;
    if (amount !== undefined) updateData.amount = amount;
    if (startDate) updateData.startDate = new Date(startDate);
    if (endDate) updateData.endDate = new Date(endDate);
    if (content) updateData.content = content;
    if (variables) updateData.variables = { ...contract.variables, ...variables };
    if (status) updateData.status = status;
    if (updatedBy) updateData.updatedBy = updatedBy;

    await contract.update(updateData);

    res.json({ success: true, data: contract, message: '合同更新成功' });
  } catch (error) {
    console.error('更新合同失败:', error);
    res.status(500).json({ success: false, message: '更新合同失败', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    if (contract.status !== 'draft') {
      return res.status(400).json({ success: false, message: '只能删除草稿状态的合同' });
    }

    await contract.destroy();

    res.json({ success: true, message: '合同删除成功' });
  } catch (error) {
    console.error('删除合同失败:', error);
    res.status(500).json({ success: false, message: '删除合同失败', error: error.message });
  }
});

router.post('/:id/generate', async (req, res) => {
  try {
    const { id } = req.params;
    const { variables } = req.body;

    const contract = await Contract.findByPk(id, {
      include: [{ model: Template, as: 'template' }]
    });

    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    if (!contract.template) {
      return res.status(400).json({ success: false, message: '该合同未使用模板，无法重新生成' });
    }

    const mergedVariables = { ...contract.variables, ...variables };
    
    try {
      const templateFn = handlebars.compile(contract.template.content);
      const generatedContent = templateFn(mergedVariables);

      await contract.update({
        content: generatedContent,
        variables: mergedVariables
      });

      res.json({ success: true, data: { content: generatedContent, variables: mergedVariables }, message: '合同内容生成成功' });
    } catch (err) {
      console.error('模板编译失败:', err);
      res.status(500).json({ success: false, message: '模板编译失败', error: err.message });
    }
  } catch (error) {
    console.error('生成合同内容失败:', error);
    res.status(500).json({ success: false, message: '生成合同内容失败', error: error.message });
  }
});

module.exports = router;
