<template>
  <div class="page-container">
    <div class="page-header" v-if="archive">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">
          <el-button type="text" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          归档详情 - {{ archive.archiveNo }}
        </h3>
        <el-button 
          type="warning" 
          v-if="archive.status === 'archived'"
          @click="handleRestore"
        >
          恢复合同
        </el-button>
      </div>
    </div>

    <div v-loading="loading" v-if="archive">
      <el-card style="margin-bottom: 20px">
        <template #header>
          <span style="font-weight: 600; font-size: 16px">归档信息</span>
        </template>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="归档编号">{{ archive.archiveNo }}</el-descriptions-item>
              <el-descriptions-item label="归档状态">
                <el-tag :type="getStatusType(archive.status)" size="large">
                  {{ getStatusText(archive.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="归档时间">{{ formatDateTime(archive.archiveTime) }}</el-descriptions-item>
              <el-descriptions-item label="归档人">{{ archive.archivedBy || '-' }}</el-descriptions-item>
              <el-descriptions-item label="原合同状态">
                <el-tag :type="getOriginalStatusType(archive.originalStatus)">
                  {{ getOriginalStatusText(archive.originalStatus) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="恢复时间">
                {{ formatDateTime(archive.restoreTime) }}
              </el-descriptions-item>
              <el-descriptions-item label="恢复人">{{ archive.restoredBy || '-' }}</el-descriptions-item>
              <el-descriptions-item label="备注">{{ archive.remark || '无' }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
          <el-col :span="12">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="合同编号">{{ archive.contractNo }}</el-descriptions-item>
              <el-descriptions-item label="合同标题">{{ archive.title }}</el-descriptions-item>
              <el-descriptions-item label="合同分类">{{ archive.category || '其他' }}</el-descriptions-item>
              <el-descriptions-item label="甲方">{{ archive.partyA }}</el-descriptions-item>
              <el-descriptions-item label="乙方">{{ archive.partyB }}</el-descriptions-item>
              <el-descriptions-item label="合同金额">
                <span style="font-weight: 600; color: #F56C6C; font-size: 18px">
                  ¥{{ formatMoney(archive.amount) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="履约进度">
                <el-progress
                  :percentage="archive.performanceProgress || 0"
                  :status="archive.performanceProgress >= 100 ? 'success' : ''"
                  :stroke-width="12"
                />
              </el-descriptions-item>
              <el-descriptions-item label="已履约金额">
                <span style="font-weight: 600; color: #67C23A">
                  ¥{{ formatMoney(archive.performanceAmount) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="开始日期">{{ formatDate(archive.startDate) }}</el-descriptions-item>
              <el-descriptions-item label="结束日期">{{ formatDate(archive.endDate) }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
        </el-row>
      </el-card>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="合同内容" name="content">
          <el-card>
            <div class="preview-container" v-html="contractContent">
            </div>
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="审批记录" name="approvals">
          <el-card>
            <el-table :data="approvalRecords" style="width: 100%">
              <el-table-column prop="step" label="步骤" width="100">
                <template #default="{ row }">
                  {{ row.step === 0 ? '提交' : `第${row.step}步` }}
                </template>
              </el-table-column>
              <el-table-column prop="action" label="操作" width="100">
                <template #default="{ row }">
                  <el-tag :type="getActionType(row.action)">
                    {{ getActionText(row.action) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="approver" label="操作人" width="150" />
              <el-table-column prop="comment" label="审批意见" min-width="200" />
              <el-table-column prop="actionTime" label="操作时间" width="180">
                <template #default="{ row }">
                  {{ formatDateTime(row.actionTime) }}
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-if="approvalRecords.length === 0" description="暂无审批记录" />
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="履约计划" name="plans">
          <el-card>
            <el-table :data="performancePlans" style="width: 100%">
              <el-table-column prop="planNo" label="计划编号" width="180" />
              <el-table-column prop="title" label="计划标题" min-width="200" />
              <el-table-column prop="plannedDate" label="计划日期" width="120">
                <template #default="{ row }">
                  {{ formatDate(row.plannedDate) }}
                </template>
              </el-table-column>
              <el-table-column prop="plannedAmount" label="计划金额" width="120">
                <template #default="{ row }">
                  ¥{{ formatMoney(row.plannedAmount) }}
                </template>
              </el-table-column>
              <el-table-column prop="progress" label="进度" width="200">
                <template #default="{ row }">
                  <el-progress
                    :percentage="row.progress || 0"
                    :status="row.progress >= 100 ? 'success' : ''"
                    :stroke-width="10"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getPlanStatusType(row.status)">
                    {{ getPlanStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="actualDate" label="实际日期" width="120">
                <template #default="{ row }">
                  {{ formatDate(row.actualDate) }}
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-if="performancePlans.length === 0" description="暂无履约计划" />
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="履约记录" name="records">
          <el-card>
            <el-table :data="performanceRecords" style="width: 100%">
              <el-table-column prop="recordNo" label="记录编号" width="180" />
              <el-table-column prop="title" label="记录标题" min-width="200" />
              <el-table-column prop="type" label="类型" width="100">
                <template #default="{ row }">
                  <el-tag :type="getRecordTypeTagType(row.type)" size="small">
                    {{ getRecordTypeText(row.type) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="amount" label="金额" width="120">
                <template #default="{ row }">
                  <span v-if="row.amount > 0" style="color: #67C23A; font-weight: 600">
                    ¥{{ formatMoney(row.amount) }}
                  </span>
                  <span v-else style="color: #909399">-</span>
                </template>
              </el-table-column>
              <el-table-column prop="progressUpdate" label="进度更新" width="100">
                <template #default="{ row }">
                  <span v-if="row.progressUpdate > 0" style="color: #409EFF; font-weight: 600">
                    +{{ row.progressUpdate }}%
                  </span>
                  <span v-else style="color: #909399">-</span>
                </template>
              </el-table-column>
              <el-table-column prop="recordDate" label="记录日期" width="120">
                <template #default="{ row }">
                  {{ formatDate(row.recordDate) }}
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
              <el-table-column prop="createdBy" label="创建人" width="100" />
            </el-table>
            <el-empty v-if="performanceRecords.length === 0" description="暂无履约记录" />
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getArchiveDetail, restoreArchive } from '@/api/archive'
import { marked } from 'marked'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const archiveId = route.params.id
const loading = ref(false)
const archive = ref(null)
const activeTab = ref('content')

const statusMap = {
  archived: { text: '已归档', type: 'success' },
  restored: { text: '已恢复', type: 'info' }
}

const originalStatusMap = {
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

const recordTypeMap = {
  payment: { text: '付款', type: 'success' },
  delivery: { text: '交货', type: 'primary' },
  service: { text: '服务', type: 'warning' },
  inspection: { text: '验收', type: 'info' },
  other: { text: '其他', type: 'info' }
}

const approvalActionMap = {
  submit: { text: '提交审批', type: 'primary' },
  approve: { text: '审批通过', type: 'success' },
  reject: { text: '审批拒绝', type: 'danger' }
}

const getStatusText = (status) => statusMap[status]?.text || status
const getStatusType = (status) => statusMap[status]?.type || 'info'
const getOriginalStatusText = (status) => originalStatusMap[status]?.text || status
const getOriginalStatusType = (status) => originalStatusMap[status]?.type || 'info'
const getPlanStatusText = (status) => planStatusMap[status]?.text || status
const getPlanStatusType = (status) => planStatusMap[status]?.type || 'info'
const getRecordTypeText = (type) => recordTypeMap[type]?.text || type
const getRecordTypeTagType = (type) => recordTypeMap[type]?.type || 'info'
const getActionText = (action) => approvalActionMap[action]?.text || action
const getActionType = (action) => approvalActionMap[action]?.type || 'info'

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
  if (!archive.value?.content) return ''
  try {
    return marked(archive.value.content)
  } catch (e) {
    return archive.value.content
  }
})

const approvalRecords = computed(() => {
  return archive.value?.approvals || []
})

const performancePlans = computed(() => {
  return archive.value?.performancePlans || []
})

const performanceRecords = computed(() => {
  return archive.value?.performanceRecords || []
})

const fetchArchive = async () => {
  loading.value = true
  try {
    const res = await getArchiveDetail(archiveId)
    archive.value = res.data?.archive
    if (res.data?.approvals) {
      archive.value.approvals = res.data.approvals
    }
    if (res.data?.performancePlans) {
      archive.value.performancePlans = res.data.performancePlans
    }
    if (res.data?.performanceRecords) {
      archive.value.performanceRecords = res.data.performanceRecords
    }
  } catch (error) {
    console.error('获取归档详情失败:', error)
    ElMessage.error('获取归档详情失败')
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/archives')
}

const handleRestore = async () => {
  try {
    await ElMessageBox.confirm('确定要恢复该归档合同吗？', '恢复确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await restoreArchive(archiveId)
    ElMessage.success('恢复成功')
    fetchArchive()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('恢复失败:', error)
    }
  }
}

onMounted(() => {
  fetchArchive()
})
</script>
