const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const { Contract, Template } = require('../models');
const marked = require('marked');
const path = require('path');
const fs = require('fs');

router.get('/:id/pdf', async (req, res) => {
  try {
    const { id } = req.params;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${encodeURIComponent(contract.title)}.pdf`);

    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 50, right: 50 }
    });

    doc.pipe(res);

    doc.font('Helvetica-Bold').fontSize(24).text(contract.title, {
      align: 'center'
    });

    doc.moveDown(2);

    doc.font('Helvetica-Bold').fontSize(14).text('合同基本信息', {
      underline: true
    });

    doc.moveDown(0.5);

    const info = [
      ['合同编号:', contract.contractNo],
      ['甲方:', contract.partyA],
      ['乙方:', contract.partyB],
      ['合同金额:', `¥${Number(contract.amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`],
      ['开始日期:', contract.startDate ? new Date(contract.startDate).toLocaleDateString('zh-CN') : '-'],
      ['结束日期:', contract.endDate ? new Date(contract.endDate).toLocaleDateString('zh-CN') : '-'],
      ['合同状态:', getStatusText(contract.status)]
    ];

    doc.font('Helvetica').fontSize(12);
    info.forEach(([label, value]) => {
      doc.font('Helvetica-Bold').text(label, { continued: true });
      doc.font('Helvetica').text(` ${value}`);
      doc.moveDown(0.3);
    });

    doc.moveDown(1);

    doc.font('Helvetica-Bold').fontSize(14).text('合同内容', {
      underline: true
    });

    doc.moveDown(0.5);

    let content = contract.content || '';
    
    content = content.replace(/^#\s*(.*)$/gm, (match, p1) => `\n${p1.toUpperCase()}\n`);
    content = content.replace(/^##\s*(.*)$/gm, (match, p1) => `\n【${p1}】\n`);
    content = content.replace(/^###\s*(.*)$/gm, (match, p1) => `\n● ${p1}\n`);
    content = content.replace(/\*\*(.*?)\*\*/g, (match, p1) => p1);
    content = content.replace(/\*(.*?)\*/g, (match, p1) => p1);
    content = content.replace(/`([^`]+)`/g, (match, p1) => p1);
    content = content.replace(/<[^>]+>/g, '');

    const lines = content.split('\n');
    doc.font('Helvetica').fontSize(11);
    
    lines.forEach(line => {
      if (line.trim() === '') {
        doc.moveDown(0.5);
      } else {
        doc.text(line.trim());
      }
    });

    doc.end();

  } catch (error) {
    console.error('生成PDF失败:', error);
    res.status(500).json({ success: false, message: '生成PDF失败', error: error.message });
  }
});

router.get('/:id/html', async (req, res) => {
  try {
    const { id } = req.params;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({ success: false, message: '合同不存在' });
    }

    let content = contract.content || '';
    try {
      content = marked(content);
    } catch (e) {
      console.error('Markdown解析失败:', e);
    }

    const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${contract.title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Microsoft YaHei', 'SimHei', sans-serif; padding: 40px; line-height: 1.8; background: #fff; }
    .container { max-width: 800px; margin: 0 auto; }
    h1 { text-align: center; font-size: 28px; margin-bottom: 30px; color: #333; }
    h2 { font-size: 18px; margin-top: 25px; margin-bottom: 10px; color: #333; border-bottom: 2px solid #409EFF; padding-bottom: 5px; }
    h3 { font-size: 16px; margin-top: 20px; margin-bottom: 8px; color: #444; }
    p { margin-bottom: 12px; text-indent: 2em; color: #333; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: center; }
    th { background-color: #f5f7fa; font-weight: 600; }
    .info-table { width: 100%; margin-bottom: 30px; }
    .info-table td { text-align: left; padding: 8px 12px; border: 1px solid #ddd; }
    .info-table td:first-child { width: 120px; font-weight: 600; background-color: #f5f7fa; }
    .signature { margin-top: 60px; }
    .signature-row { display: flex; justify-content: space-between; margin-top: 40px; }
    .signature-col { width: 45%; text-align: center; }
    .signature-line { border-bottom: 1px solid #333; margin-top: 60px; margin-bottom: 10px; }
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>${contract.title}</h1>
    
    <table class="info-table">
      <tr><td>合同编号</td><td>${contract.contractNo}</td></tr>
      <tr><td>甲方</td><td>${contract.partyA}</td></tr>
      <tr><td>乙方</td><td>${contract.partyB}</td></tr>
      <tr><td>合同金额</td><td>¥${Number(contract.amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</td></tr>
      <tr><td>开始日期</td><td>${contract.startDate ? new Date(contract.startDate).toLocaleDateString('zh-CN') : '-'}</td></tr>
      <tr><td>结束日期</td><td>${contract.endDate ? new Date(contract.endDate).toLocaleDateString('zh-CN') : '-'}</td></tr>
    </table>

    <div class="content">
      ${content}
    </div>
  </div>
  
  <div class="no-print" style="text-align: center; margin-top: 50px; padding: 20px; background: #f5f7fa;">
    <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; background: #409EFF; color: #fff; border: none; border-radius: 4px;">
      打印/导出PDF
    </button>
  </div>
</body>
</html>
    `;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);

  } catch (error) {
    console.error('生成HTML失败:', error);
    res.status(500).json({ success: false, message: '生成HTML失败', error: error.message });
  }
});

function getStatusText(status) {
  const map = {
    draft: '草稿',
    pending_approval: '待审批',
    approved: '已审批',
    rejected: '已拒绝',
    performing: '履约中',
    completed: '已完成',
    archived: '已归档'
  };
  return map[status] || status;
}

module.exports = router;
