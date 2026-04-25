const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Contract = sequelize.define('Contract', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  contractNo: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    comment: '合同编号'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '合同标题'
  },
  templateId: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: '使用的模板ID'
  },
  templateName: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '模板名称'
  },
  partyA: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '甲方'
  },
  partyB: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '乙方'
  },
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    comment: '合同金额'
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '合同开始日期'
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '合同结束日期'
  },
  status: {
    type: DataTypes.ENUM('draft', 'pending_approval', 'approved', 'rejected', 'performing', 'completed', 'archived'),
    defaultValue: 'draft',
    comment: '合同状态'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '合同内容（HTML/Markdown）'
  },
  variables: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: '合同变量（JSON格式）'
  },
  performanceProgress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '履约进度（0-100）'
  },
  performanceAmount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    comment: '已履约金额'
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '创建人'
  },
  updatedBy: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '更新人'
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
  tableName: 'contracts',
  timestamps: true
});

module.exports = Contract;
