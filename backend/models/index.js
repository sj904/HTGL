const sequelize = require('../config/database');

const Contract = require('./Contract');
const Template = require('./Template');
const { Approval, ApprovalRecord } = require('./Approval');
const { PerformancePlan, PerformanceRecord } = require('./Performance');
const Archive = require('./Archive');

Contract.belongsTo(Template, { foreignKey: 'templateId', as: 'template' });
Template.hasMany(Contract, { foreignKey: 'templateId', as: 'contracts' });

Contract.hasMany(Approval, { foreignKey: 'contractId', as: 'approvals' });
Approval.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });

Approval.hasMany(ApprovalRecord, { foreignKey: 'approvalId', as: 'records' });
ApprovalRecord.belongsTo(Approval, { foreignKey: 'approvalId', as: 'approval' });
ApprovalRecord.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });

Contract.hasMany(PerformancePlan, { foreignKey: 'contractId', as: 'performancePlans' });
PerformancePlan.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });

Contract.hasMany(PerformanceRecord, { foreignKey: 'contractId', as: 'performanceRecords' });
PerformanceRecord.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });
PerformanceRecord.belongsTo(PerformancePlan, { foreignKey: 'planId', as: 'plan' });

Contract.hasOne(Archive, { foreignKey: 'contractId', as: 'archive' });
Archive.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });

module.exports = {
  sequelize,
  Contract,
  Template,
  Approval,
  ApprovalRecord,
  PerformancePlan,
  PerformanceRecord,
  Archive
};
