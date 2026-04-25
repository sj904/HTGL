const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PerformancePlan = sequelize.define('PerformancePlan', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  contractId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: '合同ID'
  },
  planNo: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    comment: '计划编号'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '计划标题'
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '计划描述'
  },
  plannedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: '计划日期'
  },
  plannedAmount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    comment: '计划金额'
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '计划进度（0-100）'
  },
  status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'delayed', 'cancelled'),
    defaultValue: 'pending',
    comment: '计划状态'
  },
  actualDate: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '实际完成日期'
  },
  actualAmount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    comment: '实际金额'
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
  tableName: 'performance_plans',
  timestamps: true
});

const PerformanceRecord = sequelize.define('PerformanceRecord', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  contractId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: '合同ID'
  },
  planId: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: '关联的履约计划ID'
  },
  recordNo: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    comment: '记录编号'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '记录标题'
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '记录描述'
  },
  recordDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    comment: '记录日期'
  },
  amount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    comment: '涉及金额'
  },
  progressUpdate: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '进度更新（0-100）'
  },
  type: {
    type: DataTypes.ENUM('payment', 'delivery', 'service', 'inspection', 'other'),
    defaultValue: 'other',
    comment: '履约类型'
  },
  createdBy: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '创建人'
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'performance_records',
  timestamps: true
});

module.exports = { PerformancePlan, PerformanceRecord };
