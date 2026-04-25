<template>
  <div class="page-container">
    <div class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">
          <el-button type="text" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          编辑合同 - {{ contract?.contractNo }}
        </h3>
        <div>
          <el-button @click="goBack">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
          <el-button type="success" v-if="contract?.status === 'draft'" @click="handleSubmit">
            提交审批
          </el-button>
        </div>
      </div>
    </div>

    <el-tabs v-model="activeTab" v-if="contract">
      <el-tab-pane label="基本信息" name="basic">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form :model="contractForm" label-width="120px">
              <el-form-item label="合同编号">
                <el-input v-model="contract.contractNo" disabled />
              </el-form-item>
              <el-form-item label="合同标题">
                <el-input v-model="contractForm.title" placeholder="请输入合同标题" />
              </el-form-item>
              <el-form-item label="使用模板">
                <el-input v-model="contract.templateName" disabled />
              </el-form-item>
              <el-form-item label="甲方">
                <el-input v-model="contractForm.partyA" placeholder="请输入甲方名称" />
              </el-form-item>
              <el-form-item label="乙方">
                <el-input v-model="contractForm.partyB" placeholder="请输入乙方名称" />
              </el-form-item>
              <el-form-item label="合同金额">
                <el-input-number
                  v-model="contractForm.amount"
                  :precision="2"
                  :min="0"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="开始日期">
                <el-date-picker
                  v-model="contractForm.startDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="结束日期">
                <el-date-picker
                  v-model="contractForm.endDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="当前状态">
                <el-tag :type="getStatusType(contract.status)">
                  {{ getStatusText(contract.status) }}
                </el-tag>
              </el-form-item>
            </el-form>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span>履约信息</span>
                </div>
              </template>
              <el-descriptions :column="1" border>
                <el-descriptions-item label="履约进度">
                  <el-progress
                    :percentage="contract.performanceProgress || 0"
                    :status="contract.performanceProgress >= 100 ? 'success' : ''"
                  />
                </el-descriptions-item>
                <el-descriptions-item label="已履约金额">
                  <span style="font-weight: 600; color: #F56C6C">
                    ¥{{ formatMoney(contract.performanceAmount) }}
                  </span>
                </el-descriptions-item>
                <el-descriptions-item label="合同总金额">
                  ¥{{ formatMoney(contract.amount) }}
                </el-descriptions-item>
                <el-descriptions-item label="履约计划数">
                  {{ contract.performancePlans?.length || 0 }} 个
                </el-descriptions-item>
                <el-descriptions-item label="履约记录数">
                  {{ contract.performanceRecords?.length || 0 }} 条
                </el-descriptions-item>
              </el-descriptions>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="合同内容" name="content">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>编辑内容（Markdown）</span>
              </template>
              <el-input
                v-model="contractForm.content"
                type="textarea"
                :rows="35"
                placeholder="请输入合同内容，支持Markdown格式"
              />
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>实时预览</span>
              </template>
              <div class="preview-container" v-html="previewContent">
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="模板变量" name="variables">
        <el-card>
          <template #header>
            <span>合同变量设置</span>
          </template>
          <el-form label-width="150px" v-if="contractVariables.length > 0">
            <el-form-item
              v-for="variable in contractVariables"
              :key="variable.name"
              :label="variable.label"
            >
              <el-input
                v-if="variable.type === 'text'"
                v-model="variableValues[variable.name]"
                :placeholder="`请输入${variable.label}`"
              />
              <el-input-number
                v-else-if="variable.type === 'number'"
                v-model="variableValues[variable.name]"
                style="width: 100%"
              />
              <el-date-picker
                v-else-if="variable.type === 'date'"
                v-model="variableValues[variable.name]"
                type="date"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
              <el-input
                v-else-if="variable.type === 'textarea'"
                v-model="variableValues[variable.name]"
                type="textarea"
                :rows="3"
                :placeholder="`请输入${variable.label}`"
              />
            </el-form-item>
          </el-form>
          <el-empty v-else description="当前合同没有定义模板变量" />
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog
      v-model="submitDialogVisible"
      title="提交审批"
      width="500px"
    >
      <el-form :model="submitForm" label-width="100px">
        <el-form-item label="审批标题">
          <el-input v-model="submitForm.title" placeholder="请输入审批标题" />
        </el-form-item>
        <el-form-item label="审批步骤">
          <el-select v-model="submitForm.totalSteps" style="width: 100%">
            <el-option :value="1" label="1级审批" />
            <el-option :value="2" label="2级审批" />
            <el-option :value="3" label="3级审批" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="submitForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="submitDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSubmit">确认提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getContractDetail, updateContract } from '@/api/contract'
import { submitApproval } from '@/api/approval'
import { marked } from 'marked'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const contractId = route.params.id
const contract = ref(null)
const activeTab = ref('basic')
const submitDialogVisible = ref(false)

const contractForm = reactive({
  title: '',
  partyA: '',
  partyB: '',
  amount: 0,
  startDate: '',
  endDate: '',
  content: ''
})

const variableValues = reactive({})

const submitForm = reactive({
  title: '',
  totalSteps: 3,
  remark: ''
})

const statusMap = {
  draft: { text: '草稿', type: 'info' },
  pending_approval: { text: '待审批', type: 'warning' },
  approved: { text: '已审批', type: 'success' },
  rejected: { text: '已拒绝', type: 'danger' },
  performing: { text: '履约中', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  archived: { text: '已归档', type: 'info' }
}

const getStatusText = (status) => statusMap[status]?.text || status
const getStatusType = (status) => statusMap[status]?.type || 'info'

const formatMoney = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const contractVariables = computed(() => {
  if (!contract.value?.template?.variables) return []
  return contract.value.template.variables
})

const previewContent = computed(() => {
  let content = contractForm.content || ''
  
  content = content.replace(/{{title}}/g, contractForm.title || '')
  content = content.replace(/{{partyA}}/g, contractForm.partyA || '')
  content = content.replace(/{{partyB}}/g, contractForm.partyB || '')
  content = content.replace(/{{amount}}/g, formatMoney(contractForm.amount))
  
  for (const key in variableValues) {
    const regex = new RegExp(`{{${key}}}`, 'g')
    content = content.replace(regex, variableValues[key] || '')
  }
  
  try {
    return marked(content)
  } catch (e) {
    return content
  }
})

const fetchContract = async () => {
  try {
    const res = await getContractDetail(contractId)
    contract.value = res.data
    
    contractForm.title = res.data.title
    contractForm.partyA = res.data.partyA
    contractForm.partyB = res.data.partyB
    contractForm.amount = Number(res.data.amount)
    contractForm.startDate = res.data.startDate ? dayjs(res.data.startDate).format('YYYY-MM-DD') : ''
    contractForm.endDate = res.data.endDate ? dayjs(res.data.endDate).format('YYYY-MM-DD') : ''
    contractForm.content = res.data.content || ''
    
    if (res.data.variables) {
      for (const key in res.data.variables) {
        variableValues[key] = res.data.variables[key]
      }
    }
    
    submitForm.title = `审批：${res.data.title}`
  } catch (error) {
    console.error('获取合同详情失败:', error)
    ElMessage.error('获取合同详情失败')
  }
}

const goBack = () => {
  router.push('/contracts/list')
}

const handleSave = async () => {
  try {
    const data = {
      ...contractForm,
      variables: { ...variableValues }
    }
    
    await updateContract(contractId, data)
    ElMessage.success('保存成功')
    fetchContract()
  } catch (error) {
    console.error('保存失败:', error)
  }
}

const handleSubmit = () => {
  submitDialogVisible.value = true
}

const confirmSubmit = async () => {
  try {
    await handleSave()
    
    await submitApproval({
      contractId,
      title: submitForm.title,
      totalSteps: submitForm.totalSteps,
      remark: submitForm.remark
    })
    
    ElMessage.success('提交审批成功')
    submitDialogVisible.value = false
    router.push('/contracts/list')
  } catch (error) {
    console.error('提交审批失败:', error)
  }
}

onMounted(() => {
  fetchContract()
})
</script>
