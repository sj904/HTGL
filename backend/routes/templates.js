const express = require('express');
const router = express.Router();
const { Template } = require('../models');
const { Op } = require('sequelize');

router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 100, category, isBuiltin, keyword } = req.query;
    
    const where = { isActive: true };
    if (category) where.category = category;
    if (isBuiltin !== undefined) where.isBuiltin = isBuiltin === 'true';
    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await Template.findAndCountAll({
      where,
      order: [['isBuiltin', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize)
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
    console.error('获取模板列表失败:', error);
    res.status(500).json({ success: false, message: '获取模板列表失败', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const template = await Template.findByPk(id);

    if (!template) {
      return res.status(404).json({ success: false, message: '模板不存在' });
    }

    res.json({ success: true, data: template });
  } catch (error) {
    console.error('获取模板详情失败:', error);
    res.status(500).json({ success: false, message: '获取模板详情失败', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, category, description, content, variables, createdBy } = req.body;

    if (!name || !content) {
      return res.status(400).json({ success: false, message: '模板名称和内容不能为空' });
    }

    const template = await Template.create({
      name,
      category: category || 'other',
      description,
      content,
      variables: variables || [],
      isBuiltin: false,
      isActive: true,
      createdBy
    });

    res.json({ success: true, data: template, message: '模板创建成功' });
  } catch (error) {
    console.error('创建模板失败:', error);
    res.status(500).json({ success: false, message: '创建模板失败', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description, content, variables } = req.body;

    const template = await Template.findByPk(id);
    if (!template) {
      return res.status(404).json({ success: false, message: '模板不存在' });
    }

    if (template.isBuiltin) {
      return res.status(400).json({ success: false, message: '内置模板不可修改' });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (category) updateData.category = category;
    if (description !== undefined) updateData.description = description;
    if (content) updateData.content = content;
    if (variables) updateData.variables = variables;

    await template.update(updateData);

    res.json({ success: true, data: template, message: '模板更新成功' });
  } catch (error) {
    console.error('更新模板失败:', error);
    res.status(500).json({ success: false, message: '更新模板失败', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const template = await Template.findByPk(id);
    if (!template) {
      return res.status(404).json({ success: false, message: '模板不存在' });
    }

    if (template.isBuiltin) {
      return res.status(400).json({ success: false, message: '内置模板不可删除' });
    }

    await template.update({ isActive: false });

    res.json({ success: true, message: '模板已禁用' });
  } catch (error) {
    console.error('删除模板失败:', error);
    res.status(500).json({ success: false, message: '删除模板失败', error: error.message });
  }
});

module.exports = router;
