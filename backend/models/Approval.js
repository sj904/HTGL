const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Approval = sequelize.define('Approval', {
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
  approvalNo: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    comment: '审批编号'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '审批标题'
  },
  step: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: '当前审批步骤'
  },
  totalSteps: {
    type: DataTypes.INTEGER,
    defaultValue: 3,
    comment: '总审批步骤'
  },
  status: {
    type: DataTypes.ENUM('pending', 'approving', 'approved', 'rejected'),
    defaultValue: 'pending',
    comment: '审批状态'
  },
  currentApprover: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '当前审批人'
  },
  nextApprover: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '下一个审批人'
  },
  submitter: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '提交人'
  },
  submitTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    comment: '提交时间'
  },
  completedTime: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '完成时间'
  },
  remark: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '备注'
  }
}, {
  tableName: 'approvals',
  timestamps: true
});

const ApprovalRecord = sequelize.define('ApprovalRecord', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  approvalId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: '审批ID'
  },
  contractId: {
    type: DataTypes.UUID,
    allowNull: false,
    comment: '合同ID'
  },
  step: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '审批步骤'
  },
  approver: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '审批人'
  },
  action: {
    type: DataTypes.ENUM('approve', 'reject', 'submit'),
    allowNull: false,
    comment: '操作类型'
  },
  comment: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '审批意见'
  },
  actionTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    comment: '操作时间'
  }
}, {
  tableName: 'approval_records',
  timestamps: true
});

module.exports = { Approval, ApprovalRecord };
