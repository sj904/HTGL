<template>
  <div class="dashboard">
    <el-row :gutter="20" class="card-summary">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="summary-item">
            <div class="summary-value" style="color: #409EFF">{{ stats.totalContracts }}</div>
            <div class="summary-label">合同总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="summary-item">
            <div class="summary-value" style="color: #E6A23C">{{ stats.pendingApprovals }}</div>
            <div class="summary-label">待审批</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="summary-item">
            <div class="summary-value" style="color: #67C23A">{{ stats.performing }}</div>
            <div class="summary-label">履约中</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="summary-item">
            <div class="summary-value" style="color: #909399">{{ stats.archived }}</div>
            <div class="summary-label">已归档</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span class="card-title">最近合同</span>
          </template>
          <el-table :data="recentContracts" style="width: 100%">
            <el-table-column prop="contractNo" label="合同编号" width="180" />
            <el-table-column prop="title" label="合同标题" min-width="200" />
            <el-table-column prop="partyA" label="甲方" width="120" />
            <el-table-column prop="partyB" label="乙方" width="120" />
            <el-table-column prop="amount" label="金额" width="120">
              <template #default="{ row }">
                ¥{{ formatMoney(row.amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button type="primary" link @click="goToDetail(row.id)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <span class="card-title">待办审批</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in pendingApprovals"
              :key="item.id"
              :type="index === 0 ? 'primary' : ''"
              :color="index === 0 ? '#409EFF' : '#909399'"
            >
              <el-card class="timeline-card">
                <div class="timeline-title">{{ item.title }}</div>
                <div class="timeline-content">
                  <span>合同编号：{{ item.contract?.contractNo }}</span>
                </div>
                <div class="timeline-footer">
                  <span>{{ formatDate(item.createdAt) }}</span>
                  <el-button type="primary" size="small" link @click="goToApproval(item.id)">
                    去审批
                  </el-button>
                </div>
              </el-card>
            </el-timeline-item>
            <el-timeline-item v-if="pendingApprovals.length === 0">
              <el-card class="timeline-card">
                <div class="timeline-empty">暂无待办审批</div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span class="card-title">快捷操作</span>
          </template>
          <el-row :gutter="20">
            <el-col :span="3">
              <el-card shadow="hover" class="quick-action" @click="goToCreateContract">
                <el-icon :size="40" color="#409EFF"><Plus /></el-icon>
                <div class="action-text">新建合同</div>
              </el-card>
            </el-col>
            <el-col :span="3">
              <el-card shadow="hover" class="quick-action" @click="goToContractList">
                <el-icon :size="40" color="#67C23A"><Document /></el-icon>
                <div class="action-text">合同列表</div>
              </el-card>
            </el-col>
            <el-col :span="3">
              <el-card shadow="hover" class="quick-action" @click="goToTemplates">
                <el-icon :size="40" color="#E6A23C"><Collection /></el-icon>
                <div class="action-text">模板管理</div>
              </el-card>
            </el-col>
            <el-col :span="3">
              <el-card shadow="hover" class="quick-action" @click="goToPendingApprovals">
                <el-icon :size="40" color="#F56C6C"><EditPen /></el-icon>
                <div class="action-text">待我审批</div>
              </el-card>
            </el-col>
            <el-col :span="3">
              <el-card shadow="hover" class="quick-action" @click="goToPerformancePlans">
                <el-icon :size="40" color="#909399"><TrendCharts /></el-icon>
                <div class="action-text">履约计划</div>
              </el-card>
            </el-col>
            <el-col :span="3">
              <el-card shadow="hover" class="quick-action" @click="goToArchives">
                <el-icon :size="40" color="#409EFF"><FolderOpened /></el-icon>
                <div class="action-text">合同归档</div>
              </el-card>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getContractList } from '@/api/contract'
import { getApprovalList } from '@/api/approval'
import dayjs from 'dayjs'

const router = useRouter()

const stats = ref({
  totalContracts: 0,
  pendingApprovals: 0,
  performing: 0,
  archived: 0
})

const recentContracts = ref([])
const pendingApprovals = ref([])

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

const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const fetchData = async () => {
  try {
    const contractRes = await getContractList({ pageSize: 100 })
    const contracts = contractRes.data?.list || []
    
    stats.value.totalContracts = contracts.length
    stats.value.pendingApprovals = contracts.filter(c => c.status === 'pending_approval').length
    stats.value.performing = contracts.filter(c => c.status === 'performing').length
    stats.value.archived = contracts.filter(c => c.status === 'archived').length
    
    recentContracts.value = contracts.slice(0, 5)

    const approvalRes = await getApprovalList({ status: 'approving', pageSize: 10 })
    pendingApprovals.value = approvalRes.data?.list || []
  } catch (error) {
    console.error('获取数据失败:', error)
  }
}

const goToCreateContract = () => router.push('/contracts/create')
const goToContractList = () => router.push('/contracts/list')
const goToTemplates = () => router.push('/templates/list')
const goToPendingApprovals = () => router.push('/approvals/pending')
const goToPerformancePlans = () => router.push('/performance/plans')
const goToArchives = () => router.push('/archives')
const goToDetail = (id) => router.push(`/contracts/detail/${id}`)
const goToApproval = (id) => router.push(`/approvals/detail/${id}`)

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.dashboard {
  min-height: 100%;
}

.card-title {
  font-weight: 600;
  font-size: 16px;
}

.timeline-card {
  margin-bottom: 10px;
}

.timeline-title {
  font-weight: 600;
  color: #303133;
  margin-bottom: 5px;
}

.timeline-content {
  font-size: 13px;
  color: #909399;
  margin-bottom: 5px;
}

.timeline-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #909399;
}

.timeline-empty {
  text-align: center;
  color: #909399;
  padding: 20px;
}

.quick-action {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.quick-action:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.action-text {
  margin-top: 10px;
  font-size: 14px;
  color: #303133;
}
</style>
