const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Template = sequelize.define('Template', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '模板名称'
  },
  category: {
    type: DataTypes.ENUM('purchase', 'sales', 'service', 'lease', 'other'),
    defaultValue: 'other',
    comment: '模板分类'
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '模板描述'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: '模板内容（Handlebars模板语法）'
  },
  variables: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: '模板变量定义（JSON数组）'
  },
  isBuiltin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否内置模板'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: '是否启用'
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '创建人'
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'templates',
  timestamps: true
});

module.exports = Template;
