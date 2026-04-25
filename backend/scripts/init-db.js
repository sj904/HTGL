const { sequelize, Template } = require('../models');

const builtinTemplates = [
  {
    name: '采购合同模板',
    category: 'purchase',
    description: '标准采购合同模板，适用于货物采购业务',
    isBuiltin: true,
    variables: [
      { name: 'partyA', label: '甲方（采购方）', type: 'text', defaultValue: '' },
      { name: 'partyAAddress', label: '甲方地址', type: 'text', defaultValue: '' },
      { name: 'partyAContact', label: '甲方联系人', type: 'text', defaultValue: '' },
      { name: 'partyB', label: '乙方（供应方）', type: 'text', defaultValue: '' },
      { name: 'partyBAddress', label: '乙方地址', type: 'text', defaultValue: '' },
      { name: 'partyBContact', label: '乙方联系人', type: 'text', defaultValue: '' },
      { name: 'goodsName', label: '货物名称', type: 'text', defaultValue: '' },
      { name: 'goodsSpec', label: '规格型号', type: 'text', defaultValue: '' },
      { name: 'quantity', label: '数量', type: 'number', defaultValue: 1 },
      { name: 'unit', label: '单位', type: 'text', defaultValue: '' },
      { name: 'unitPrice', label: '单价', type: 'number', defaultValue: 0 },
      { name: 'amount', label: '总金额', type: 'number', defaultValue: 0 },
      { name: 'amountInWords', label: '大写金额', type: 'text', defaultValue: '' },
      { name: 'deliveryDate', label: '交货日期', type: 'date', defaultValue: '' },
      { name: 'deliveryLocation', label: '交货地点', type: 'text', defaultValue: '' },
      { name: 'paymentTerms', label: '付款方式', type: 'textarea', defaultValue: '货到验收合格后30日内支付' },
      { name: 'contractDate', label: '签订日期', type: 'date', defaultValue: '' }
    ],
    content: `
# 采购合同

## 甲方（采购方）：
名称：{{partyA}}  
地址：{{partyAAddress}}  
联系人：{{partyAContact}}

## 乙方（供应方）：
名称：{{partyB}}  
地址：{{partyBAddress}}  
联系人：{{partyBContact}}

根据《中华人民共和国民法典》及相关法律法规的规定，甲乙双方本着平等互利、诚实信用的原则，经充分协商，就甲方向乙方采购以下货物事宜，达成如下协议：

## 第一条 货物基本信息

| 货物名称 | 规格型号 | 数量 | 单位 | 单价（元） | 金额（元） |
|---------|---------|------|------|-----------|-----------|
| {{goodsName}} | {{goodsSpec}} | {{quantity}} | {{unit}} | {{unitPrice}} | {{amount}} |

**合计金额（大写）：** {{amountInWords}}  
**合计金额（小写）：** ¥{{amount}}元

## 第二条 质量标准

乙方所供货物必须符合国家相关标准及甲方要求，确保产品质量合格。

## 第三条 交货方式

1. **交货日期：** {{deliveryDate}}
2. **交货地点：** {{deliveryLocation}}
3. **运输方式：** 由乙方负责运输并承担相关费用。

## 第四条 验收标准

1. 甲方收到货物后，应在3个工作日内进行验收。
2. 如发现货物质量、数量、规格等与合同约定不符，甲方有权拒收并要求乙方更换或退货。

## 第五条 付款方式

{{paymentTerms}}

## 第六条 违约责任

1. 如乙方逾期交货，每逾期一日，应按逾期交货金额的0.5‰向甲方支付违约金。
2. 如甲方逾期付款，每逾期一日，应按逾期付款金额的0.5‰向乙方支付违约金。

## 第七条 争议解决

本合同履行过程中发生的争议，由双方协商解决；协商不成的，可向甲方所在地人民法院提起诉讼。

## 第八条 其他约定

1. 本合同自双方签字盖章之日起生效。
2. 本合同一式两份，甲乙双方各执一份，具有同等法律效力。
3. 未尽事宜，双方可另行签订补充协议。

**签订日期：** {{contractDate}}

---

**甲方（盖章）：** ____________________  
**法定代表人/授权代表（签字）：** ____________  
**日期：** ____________

**乙方（盖章）：** ____________________  
**法定代表人/授权代表（签字）：** ____________  
**日期：** ____________
`
  },
  {
    name: '销售合同模板',
    category: 'sales',
    description: '标准销售合同模板，适用于产品销售业务',
    isBuiltin: true,
    variables: [
      { name: 'seller', label: '卖方（甲方）', type: 'text', defaultValue: '' },
      { name: 'sellerAddress', label: '卖方地址', type: 'text', defaultValue: '' },
      { name: 'buyer', label: '买方（乙方）', type: 'text', defaultValue: '' },
      { name: 'buyerAddress', label: '买方地址', type: 'text', defaultValue: '' },
      { name: 'productName', label: '产品名称', type: 'text', defaultValue: '' },
      { name: 'productSpec', label: '产品规格', type: 'text', defaultValue: '' },
      { name: 'quantity', label: '数量', type: 'number', defaultValue: 1 },
      { name: 'unit', label: '单位', type: 'text', defaultValue: '' },
      { name: 'unitPrice', label: '单价', type: 'number', defaultValue: 0 },
      { name: 'totalAmount', label: '总金额', type: 'number', defaultValue: 0 },
      { name: 'deliveryTime', label: '交货时间', type: 'date', defaultValue: '' },
      { name: 'deliveryPlace', label: '交货地点', type: 'text', defaultValue: '' },
      { name: 'paymentMethod', label: '付款方式', type: 'textarea', defaultValue: '预付30%货款，发货前支付剩余70%' },
      { name: 'warrantyPeriod', label: '质保期', type: 'text', defaultValue: '12个月' },
      { name: 'contractDate', label: '签订日期', type: 'date', defaultValue: '' }
    ],
    content: `
# 销售合同

## 卖方（甲方）：
名称：{{seller}}  
地址：{{sellerAddress}}

## 买方（乙方）：
名称：{{buyer}}  
地址：{{buyerAddress}}

根据《中华人民共和国民法典》及相关法律法规，甲乙双方经友好协商，就乙方向甲方购买产品事宜，达成如下协议：

## 第一条 产品明细

| 产品名称 | 规格型号 | 数量 | 单位 | 单价（元） | 金额（元） |
|---------|---------|------|------|-----------|-----------|
| {{productName}} | {{productSpec}} | {{quantity}} | {{unit}} | {{unitPrice}} | {{totalAmount}} |

**合同总价：** ¥{{totalAmount}}元

## 第二条 质量要求

1. 甲方保证所售产品符合国家标准及行业标准。
2. 产品质保期为{{warrantyPeriod}}，自验收合格之日起计算。

## 第三条 交货安排

1. **交货时间：** {{deliveryTime}}
2. **交货地点：** {{deliveryPlace}}
3. **运输方式：** 公路运输，运费由甲方承担。

## 第四条 验收方式

1. 乙方收到货物后应及时验收，如有异议应在7日内提出。
2. 验收标准：按国家标准及合同约定执行。

## 第五条 付款方式

{{paymentMethod}}

## 第六条 违约责任

1. 甲方逾期交货的，应按日向乙方支付逾期交货金额0.3‰的违约金。
2. 乙方逾期付款的，应按日向甲方支付逾期付款金额0.3‰的违约金。

## 第七条 争议解决

本合同争议由双方协商解决，协商不成的，向甲方所在地人民法院起诉。

**签订日期：** {{contractDate}}

---

**甲方（卖方）：** ____________________  
**签字：** ____________  
**日期：** ____________

**乙方（买方）：** ____________________  
**签字：** ____________  
**日期：** ____________
`
  },
  {
    name: '服务合同模板',
    category: 'service',
    description: '标准服务合同模板，适用于各类服务外包业务',
    isBuiltin: true,
    variables: [
      { name: 'partyA', label: '甲方（委托方）', type: 'text', defaultValue: '' },
      { name: 'partyB', label: '乙方（服务方）', type: 'text', defaultValue: '' },
      { name: 'serviceType', label: '服务类型', type: 'text', defaultValue: '' },
      { name: 'serviceContent', label: '服务内容', type: 'textarea', defaultValue: '' },
      { name: 'serviceStandard', label: '服务标准', type: 'textarea', defaultValue: '' },
      { name: 'startDate', label: '服务开始日期', type: 'date', defaultValue: '' },
      { name: 'endDate', label: '服务结束日期', type: 'date', defaultValue: '' },
      { name: 'serviceFee', label: '服务费用', type: 'number', defaultValue: 0 },
      { name: 'paymentSchedule', label: '付款计划', type: 'textarea', defaultValue: '按月支付' },
      { name: 'contactPersonA', label: '甲方联系人', type: 'text', defaultValue: '' },
      { name: 'contactPersonB', label: '乙方联系人', type: 'text', defaultValue: '' },
      { name: 'contractDate', label: '签订日期', type: 'date', defaultValue: '' }
    ],
    content: `
# 服务合同

## 甲方（委托方）：{{partyA}}
## 乙方（服务方）：{{partyB}}

根据《中华人民共和国民法典》及相关法律法规，甲乙双方本着平等自愿、诚实信用的原则，经协商一致，就甲方委托乙方提供{{serviceType}}服务事宜，签订本合同。

## 第一条 服务内容

乙方应按照甲方要求提供以下服务：

{{serviceContent}}

## 第二条 服务标准

乙方提供的服务应达到以下标准：

{{serviceStandard}}

## 第三条 服务期限

1. 服务期限：自{{startDate}}至{{endDate}}。
2. 如需延长服务期限，双方应另行签订补充协议。

## 第四条 服务费用及支付

1. 本合同服务费用总额为：¥{{serviceFee}}元。
2. 付款方式：

{{paymentSchedule}}

## 第五条 双方权利义务

**甲方权利义务：**
1. 及时向乙方提供服务所需的必要资料和信息。
2. 按合同约定支付服务费用。
3. 对乙方服务进行监督检查。

**乙方权利义务：**
1. 按合同约定提供专业、高效的服务。
2. 定期向甲方汇报服务进展情况。
3. 对服务过程中知悉的甲方信息予以保密。

## 第六条 联系人

1. 甲方联系人：{{contactPersonA}}
2. 乙方联系人：{{contactPersonB}}

## 第七条 违约责任

1. 如乙方未按约定提供服务，甲方有权要求乙方整改，并可扣除相应服务费用。
2. 如甲方逾期支付服务费用，应按日向乙方支付逾期金额0.5‰的违约金。

## 第八条 争议解决

本合同履行过程中发生的争议，由双方友好协商解决；协商不成的，可向合同签订地人民法院提起诉讼。

**签订日期：** {{contractDate}}

---

**甲方（盖章）：** ____________________  
**代表签字：** ____________  
**日期：** ____________

**乙方（盖章）：** ____________________  
**代表签字：** ____________  
**日期：** ____________
`
  },
  {
    name: '租赁合同模板',
    category: 'lease',
    description: '标准租赁合同模板，适用于房屋、设备等租赁业务',
    isBuiltin: true,
    variables: [
      { name: 'lessor', label: '出租人（甲方）', type: 'text', defaultValue: '' },
      { name: 'lessee', label: '承租人（乙方）', type: 'text', defaultValue: '' },
      { name: 'leaseItem', label: '租赁物', type: 'text', defaultValue: '' },
      { name: 'leaseAddress', label: '租赁物地址/位置', type: 'text', defaultValue: '' },
      { name: 'leaseArea', label: '租赁面积/数量', type: 'text', defaultValue: '' },
      { name: 'leasePurpose', label: '租赁用途', type: 'text', defaultValue: '' },
      { name: 'startDate', label: '租赁开始日期', type: 'date', defaultValue: '' },
      { name: 'endDate', label: '租赁结束日期', type: 'date', defaultValue: '' },
      { name: 'monthlyRent', label: '月租金', type: 'number', defaultValue: 0 },
      { name: 'deposit', label: '押金', type: 'number', defaultValue: 0 },
      { name: 'paymentDay', label: '付款日期', type: 'text', defaultValue: '每月5日前' },
      { name: 'contractDate', label: '签订日期', type: 'date', defaultValue: '' }
    ],
    content: `
# 租赁合同

## 出租人（甲方）：{{lessor}}
## 承租人（乙方）：{{lessee}}

根据《中华人民共和国民法典》及相关法律法规，甲乙双方在平等自愿、协商一致的基础上，就乙方租赁甲方资产事宜，签订本合同。

## 第一条 租赁物基本情况

1. **租赁物：** {{leaseItem}}
2. **地址/位置：** {{leaseAddress}}
3. **面积/数量：** {{leaseArea}}
4. **租赁用途：** {{leasePurpose}}

## 第二条 租赁期限

租赁期限：自{{startDate}}至{{endDate}}止。

## 第三条 租金及支付方式

1. **月租金：** ¥{{monthlyRent}}元。
2. **押金：** ¥{{deposit}}元。乙方应在合同签订之日起3日内支付押金。合同期满后，如乙方无违约行为，甲方应在7日内无息退还押金。
3. **支付方式：** {{paymentDay}}支付当月租金。

## 第四条 双方权利义务

**甲方权利义务：**
1. 按合同约定交付租赁物。
2. 保证租赁物符合正常使用标准。
3. 对租赁物进行定期检查和维护。

**乙方权利义务：**
1. 按合同约定支付租金及相关费用。
2. 合理使用租赁物，不得擅自改变用途。
3. 租赁期满后，按时交还租赁物。

## 第五条 违约责任

1. 乙方逾期支付租金的，应按日支付逾期金额0.5‰的违约金。
2. 乙方擅自改变租赁物用途的，甲方有权解除合同并要求赔偿损失。
3. 甲方逾期交付租赁物的，应相应减免租金。

## 第六条 其他约定

1. 租赁期满，乙方如需续租，应提前30天书面通知甲方。
2. 本合同未尽事宜，双方可另行签订补充协议。
3. 本合同一式两份，双方各执一份，具有同等法律效力。

**签订日期：** {{contractDate}}

---

**甲方（签字/盖章）：** ____________________  
**日期：** ____________

**乙方（签字/盖章）：** ____________________  
**日期：** ____________
`
  }
];

async function initTemplates() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');

    for (const templateData of builtinTemplates) {
      const existingTemplate = await Template.findOne({
        where: { name: templateData.name, isBuiltin: true }
      });

      if (!existingTemplate) {
        await Template.create(templateData);
        console.log(`已创建模板: ${templateData.name}`);
      } else {
        console.log(`模板已存在: ${templateData.name}`);
      }
    }

    console.log('模板初始化完成');
    process.exit(0);
  } catch (error) {
    console.error('模板初始化失败:', error);
    process.exit(1);
  }
}

initTemplates();
