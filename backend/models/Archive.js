const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Archive = sequelize.define('Archive', {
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
  archiveNo: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    comment: '归档编号'
  },
  contractNo: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '合同编号'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '合同标题'
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '合同分类'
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
    type: DataTypes.ENUM('archived', 'restored'),
    defaultValue: 'archived',
    comment: '归档状态'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '合同内容快照'
  },
  variables: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: '合同变量快照'
  },
  performanceProgress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '履约进度快照'
  },
  performanceAmount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    comment: '已履约金额快照'
  },
  originalStatus: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '原合同状态'
  },
  archiveTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    comment: '归档时间'
  },
  archivedBy: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '归档人'
  },
  restoreTime: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '恢复时间'
  },
  restoredBy: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '恢复人'
  },
  remark: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '备注'
  }
}, {
  tableName: 'archives',
  timestamps: true
});

module.exports = Archive;
