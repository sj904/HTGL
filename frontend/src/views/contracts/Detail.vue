<template>
  <div class="page-container">
    <div class="page-header" v-if="contract">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">
          <el-button type="text" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          合同详情 - {{ contract.contractNo }}
        </h3>
        <div>
          <el-dropdown @command="handleDownload">
            <el-button type="primary">
              <el-icon><Download /></el-icon>
              下载
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="pdf">下载 PDF 格式</el-dropdown-item>
                <el-dropdown-item command="html">下载 HTML 格式</el-dropdown-item>
                <el-dropdown-item command="preview">预览并打印</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button @click="goBack">返回列表</el-button>
          <el-button v-if="contract.status === 'draft'" @click="goToEdit">
            编辑合同
          </el-button>
          <el-button type="warning" v-if="contract.status === 'draft'" @click="handleSubmit">
            提交审批
          </el-button>
          <el-button type="success" v-if="(contract.status === 'approved' || contract.status === 'performing') && !hasArchive" @click="handleArchive">
            归档
          </el-button>
        </div>
      </div>
    </div>

    <div v-loading="loading" v-if="contract">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card>
            <template #header>
              <span style="font-weight: 600; font-size: 16px">{{ contract.title }}</span>
            </template>
            <el-descriptions :column="3" border>
              <el-descriptions-item label="合同编号">{{ contract.contractNo }}</el-descriptions-item>
              <el-descriptions-item label="合同模板">{{ contract.templateName || '空白合同' }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <el-tag :type="getStatusType(contract.status)">{{ getStatusText(contract.status) }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="甲方">{{ contract.partyA }}</el-descriptions-item>
              <el-descriptions-item label="乙方">{{ contract.partyB }}</el-descriptions-item>
              <el-descriptions-item label="合同金额">
                <span style="font-weight: 600; color: #F56C6C; font-size: 18px">
                  ¥{{ formatMoney(contract.amount) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="开始日期">{{ formatDate(contract.startDate) }}</el-descriptions-item>
              <el-descriptions-item label="结束日期">{{ formatDate(contract.endDate) }}</el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ formatDateTime(contract.createdAt) }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card style="margin-top: 20px">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: 600">履约进度</span>
                <el-button type="primary" link v-if="contract.status === 'approved' || contract.status === 'performing'" @click="openPerformanceDialog">
                  添加履约记录
                </el-button>
              </div>
            </template>
            <el-row :gutter="20">
              <el-col :span="12">
                <div style="text-align: center; padding: 20px">
                  <el-progress
                    type="dashboard"
                    :percentage="contract.performanceProgress || 0"
                    :width="150"
                    :stroke-width="12"
                    :color="contract.performanceProgress >= 100 ? '#67C23A' : '#409EFF'"
                  >
                    <template #default="{ percentage }">
                      <span class="percentage-value">{{ percentage }}%</span>
                      <span class="percentage-label">履约进度</span>
                    </template>
                  </el-progress>
                </div>
              </el-col>
              <el-col :span="12">
                <el-descriptions :column="1" border>
                  <el-descriptions-item label="合同总金额">
                    ¥{{ formatMoney(contract.amount) }}
                  </el-descriptions-item>
                  <el-descriptions-item label="已履约金额">
                    <span style="font-weight: 600; color: #67C23A">
                      ¥{{ formatMoney(contract.performanceAmount) }}
                    </span>
                  </el-descriptions-item>
                  <el-descriptions-item label="履约计划数">
                    {{ contract.performancePlans?.length || 0 }} 个
                  </el-descriptions-item>
                  <el-descriptions-item label="履约记录数">
                    {{ contract.performanceRecords?.length || 0 }} 条
                  </el-descriptions-item>
                </el-descriptions>
              </el-col>
            </el-row>
          </el-card>

          <el-card style="margin-top: 20px">
            <template #header>
              <span style="font-weight: 600">合同内容</span>
            </template>
            <div class="preview-container" v-html="contractContent">
            </div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card>
            <template #header>
              <span style="font-weight: 600">审批流程</span>
            </template>
            <el-timeline>
              <el-timeline-item
                v-for="(record, index) in approvalRecords"
                :key="record.id"
                :type="record.action === 'approve' ? 'success' : record.action === 'reject' ? 'danger' : 'primary'"
                :timestamp="formatDateTime(record.actionTime)"
                placement="top"
              >
                <el-card shadow="never" style="margin-bottom: 10px">
                  <div style="font-weight: 600; color: #303133">
                    {{ getApprovalActionText(record.action) }}
                  </div>
                  <div style="font-size: 13px; color: #909399; margin-top: 5px">
                    审批人：{{ record.approver }}
                  </div>
                  <div v-if="record.comment" style="font-size: 13px; color: #606266; margin-top: 5px">
                    意见：{{ record.comment }}
                  </div>
                </el-card>
              </el-timeline-item>
              <el-timeline-item v-if="approvalRecords.length === 0">
                <el-empty description="暂无审批记录" :image-size="60" />
              </el-timeline-item>
            </el-timeline>
          </el-card>

          <el-card style="margin-top: 20px">
            <template #header>
              <span style="font-weight: 600">履约计划</span>
            </template>
            <div v-if="contract.performancePlans?.length > 0">
              <div
                v-for="plan in contract.performancePlans"
                :key="plan.id"
                style="border: 1px solid #dcdfe6; border-radius: 4px; padding: 12px; margin-bottom: 10px"
              >
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px">
                  <span style="font-weight: 600">{{ plan.title }}</span>
                  <el-tag :type="getPlanStatusType(plan.status)" size="small">
                    {{ getPlanStatusText(plan.status) }}
                  </el-tag>
                </div>
                <el-progress
                  :percentage="plan.progress || 0"
                  :status="plan.progress >= 100 ? 'success' : ''"
                  :stroke-width="8"
                  style="margin-bottom: 8px"
                />
                <div style="display: flex; justify-content: space-between; font-size: 12px; color: #909399">
                  <span>计划：{{ formatDate(plan.plannedDate) }}</span>
                  <span>金额：¥{{ formatMoney(plan.plannedAmount) }}</span>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无履约计划" :image-size="60" />
          </el-card>

          <el-card style="margin-top: 20px">
            <template #header>
              <span style="font-weight: 600">最近履约记录</span>
            </template>
            <div v-if="recentPerformanceRecords.length > 0">
              <div
                v-for="record in recentPerformanceRecords"
                :key="record.id"
                style="border-left: 3px solid #409EFF; padding-left: 12px; margin-bottom: 15px"
              >
                <div style="font-weight: 600; color: #303133">{{ record.title }}</div>
                <div style="font-size: 12px; color: #909399; margin-top: 5px">
                  {{ formatDateTime(record.recordDate) }}
                </div>
                <div v-if="record.amount > 0" style="font-size: 13px; color: #67C23A; margin-top: 5px">
                  金额：¥{{ formatMoney(record.amount) }}
                </div>
                <div v-if="record.progressUpdate > 0" style="font-size: 13px; color: #409EFF; margin-top: 5px">
                  进度更新：+{{ record.progressUpdate }}%
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无履约记录" :image-size="60" />
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog
      v-model="performanceDialogVisible"
      title="添加履约记录"
      width="500px"
    >
      <el-form :model="performanceForm" label-width="100px">
        <el-form-item label="记录标题">
          <el-input v-model="performanceForm.title" placeholder="请输入记录标题" />
        </el-form-item>
        <el-form-item label="记录类型">
          <el-select v-model="performanceForm.type" style="width: 100%">
            <el-option label="付款" value="payment" />
            <el-option label="交货" value="delivery" />
            <el-option label="服务" value="service" />
            <el-option label="验收" value="inspection" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number
            v-model="performanceForm.amount"
            :precision="2"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="进度更新">
          <el-slider v-model="performanceForm.progressUpdate" :min="0" :max="100" :show-input="true" />
        </el-form-item>
        <el-form-item label="记录日期">
          <el-date-picker
            v-model="performanceForm.recordDate"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="performanceForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入描述（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="performanceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddPerformance">确认添加</el-button>
      </template>
    </el-dialog>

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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, ArrowDown } from '@element-plus/icons-vue'
import { getContractDetail } from '@/api/contract'
import { submitApproval } from '@/api/approval'
import { createPerformanceRecord } from '@/api/performance'
import { createArchive } from '@/api/archive'
import { marked } from 'marked'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const contractId = route.params.id
const loading = ref(false)
const contract = ref(null)
const performanceDialogVisible = ref(false)
const submitDialogVisible = ref(false)

const performanceForm = reactive({
  title: '',
  type: 'other',
  amount: 0,
  progressUpdate: 0,
  recordDate: dayjs().format('YYYY-MM-DD'),
  description: ''
})

const submitForm = reactive({
  title: '',
  totalSteps: 3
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

const planStatusMap = {
  pending: { text: '待执行', type: 'info' },
  in_progress: { text: '进行中', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  delayed: { text: '已延期', type: 'warning' },
  cancelled: { text: '已取消', type: 'danger' }
}

const approvalActionMap = {
  submit: '提交审批',
  approve: '审批通过',
  reject: '审批拒绝'
}

const getStatusText = (status) => statusMap[status]?.text || status
const getStatusType = (status) => statusMap[status]?.type || 'info'
const getPlanStatusText = (status) => planStatusMap[status]?.text || status
const getPlanStatusType = (status) => planStatusMap[status]?.type || 'info'
const getApprovalActionText = (action) => approvalActionMap[action] || action

const formatMoney = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const contractContent = computed(() => {
  if (!contract.value?.content) return ''
  try {
    return marked(contract.value.content)
  } catch (e) {
    return contract.value.content
  }
})

const approvalRecords = computed(() => {
  return contract.value?.approvals || []
})

const recentPerformanceRecords = computed(() => {
  const records = contract.value?.performanceRecords || []
  return records.slice(0, 5)
})

const hasArchive = computed(() => {
  return !!contract.value?.archive
})

const fetchContract = async () => {
  loading.value = true
  try {
    const res = await getContractDetail(contractId)
    contract.value = res.data
    submitForm.title = `审批：${res.data.title}`
  } catch (error) {
    console.error('获取合同详情失败:', error)
    ElMessage.error('获取合同详情失败')
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/contracts/list')
}

const goToEdit = () => {
  router.push(`/contracts/edit/${contractId}`)
}

const openPerformanceDialog = () => {
  performanceForm.title = ''
  performanceForm.type = 'other'
  performanceForm.amount = 0
  performanceForm.progressUpdate = 0
  performanceForm.recordDate = dayjs().format('YYYY-MM-DD')
  performanceForm.description = ''
  performanceDialogVisible.value = true
}

const confirmAddPerformance = async () => {
  try {
    await createPerformanceRecord({
      contractId,
      ...performanceForm
    })
    ElMessage.success('添加成功')
    performanceDialogVisible.value = false
    fetchContract()
  } catch (error) {
    console.error('添加履约记录失败:', error)
  }
}

const handleSubmit = () => {
  submitDialogVisible.value = true
}

const confirmSubmit = async () => {
  try {
    await submitApproval({
      contractId,
      title: submitForm.title,
      totalSteps: submitForm.totalSteps
    })
    ElMessage.success('提交审批成功')
    submitDialogVisible.value = false
    fetchContract()
  } catch (error) {
    console.error('提交审批失败:', error)
  }
}

const handleArchive = async () => {
  try {
    await ElMessageBox.confirm('确定要归档该合同吗？', '归档确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })
    
    await createArchive({ contractId })
    ElMessage.success('归档成功')
    fetchContract()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('归档失败:', error)
    }
  }
}

const handleDownload = (command) => {
  const baseUrl = '/api/exports'
  const title = encodeURIComponent(contract.value?.title || 'contract')
  
  if (command === 'pdf') {
    window.open(`${baseUrl}/${contractId}/pdf`, '_blank')
  } else if (command === 'html') {
    window.open(`${baseUrl}/${contractId}/html`, '_blank')
  } else if (command === 'preview') {
    window.open(`${baseUrl}/${contractId}/html`, '_blank')
  }
}

onMounted(() => {
  fetchContract()
})
</script>

<style scoped>
.percentage-value {
  display: block;
  font-size: 28px;
  font-weight: 600;
}

.percentage-label {
  font-size: 14px;
  color: #909399;
}
</style>
