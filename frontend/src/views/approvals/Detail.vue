<template>
  <div class="page-container">
    <div class="page-header" v-if="approval">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">
          <el-button type="text" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          审批详情 - {{ approval.approvalNo }}
        </h3>
        <div v-if="approval.status === 'approving'">
          <el-button type="success" @click="handleApprove">通过</el-button>
          <el-button type="danger" @click="handleReject">拒绝</el-button>
        </div>
      </div>
    </div>

    <div v-loading="loading" v-if="approval">
      <el-card style="margin-bottom: 20px">
        <template #header>
          <span style="font-weight: 600; font-size: 16px">{{ approval.title }}</span>
        </template>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="审批编号">{{ approval.approvalNo }}</el-descriptions-item>
              <el-descriptions-item label="审批状态">
                <el-tag :type="getStatusType(approval.status)" size="large">
                  {{ getStatusText(approval.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="当前审批人">{{ approval.currentApprover || '-' }}</el-descriptions-item>
              <el-descriptions-item label="下一个审批人">{{ approval.nextApprover || '-' }}</el-descriptions-item>
              <el-descriptions-item label="提交人">{{ approval.submitter }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
          <el-col :span="12">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="关联合同">
                <el-button type="primary" link @click="goToContractDetail">
                  {{ approval.contract?.contractNo || '-' }} - {{ approval.contract?.title || '-' }}
                </el-button>
              </el-descriptions-item>
              <el-descriptions-item label="审批进度">
                <el-progress
                  :percentage="Math.round((approval.step / approval.totalSteps) * 100)"
                  :status="approval.status === 'approved' ? 'success' : approval.status === 'rejected' ? 'exception' : ''"
                  :stroke-width="12"
                />
              </el-descriptions-item>
              <el-descriptions-item label="提交时间">{{ formatDateTime(approval.submitTime) }}</el-descriptions-item>
              <el-descriptions-item label="完成时间">{{ formatDateTime(approval.completedTime) }}</el-descriptions-item>
              <el-descriptions-item label="备注">{{ approval.remark || '无' }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
        </el-row>
      </el-card>

      <el-card>
        <template #header>
          <span style="font-weight: 600">审批流程记录</span>
        </template>
        <el-steps :active="currentStep" finish-status="success" align-center>
          <el-step
            v-for="(step, index) in approval.totalSteps"
            :key="index"
            :title="`第${index + 1}步审批`"
          />
        </el-steps>

        <el-timeline style="margin-top: 30px">
          <el-timeline-item
            v-for="(record, index) in approvalRecords"
            :key="record.id"
            :type="record.action === 'approve' ? 'success' : record.action === 'reject' ? 'danger' : 'primary'"
            :timestamp="formatDateTime(record.actionTime)"
            placement="top"
          >
            <el-card shadow="hover">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px">
                <div style="font-weight: 600; font-size: 16px; color: #303133">
                  {{ getApprovalActionText(record.action) }}
                </div>
                <el-tag :type="getActionType(record.action)">
                  {{ record.step === 0 ? '提交' : `第${record.step}步` }}
                </el-tag>
              </div>
              <el-divider style="margin: 10px 0" />
              <div style="display: flex; gap: 20px; margin-bottom: 10px">
                <div>
                  <span style="color: #909399">审批人：</span>
                  <span style="font-weight: 600">{{ record.approver }}</span>
                </div>
                <div>
                  <span style="color: #909399">操作时间：</span>
                  <span>{{ formatDateTime(record.actionTime) }}</span>
                </div>
              </div>
              <div v-if="record.comment">
                <span style="color: #909399">审批意见：</span>
                <span>{{ record.comment }}</span>
              </div>
            </el-card>
          </el-timeline-item>
          <el-timeline-item v-if="approvalRecords.length === 0">
            <el-empty description="暂无审批记录" :image-size="60" />
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>

    <el-dialog
      v-model="approveDialogVisible"
      title="审批通过"
      width="500px"
    >
      <el-form :model="approveForm" label-width="80px">
        <el-form-item label="审批意见">
          <el-input
            v-model="approveForm.comment"
            type="textarea"
            :rows="3"
            placeholder="请输入审批意见（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="approveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmApprove">确认通过</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="rejectDialogVisible"
      title="审批拒绝"
      width="500px"
    >
      <el-form :model="rejectForm" label-width="80px">
        <el-form-item label="拒绝原因">
          <el-input
            v-model="rejectForm.comment"
            type="textarea"
            :rows="3"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认拒绝</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getApprovalDetail, approveApproval, rejectApproval } from '@/api/approval'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const approvalId = route.params.id
const loading = ref(false)
const approval = ref(null)
const approveDialogVisible = ref(false)
const rejectDialogVisible = ref(false)

const approveForm = reactive({
  comment: ''
})

const rejectForm = reactive({
  comment: ''
})

const statusMap = {
  pending: { text: '待提交', type: 'info' },
  approving: { text: '审批中', type: 'warning' },
  approved: { text: '已通过', type: 'success' },
  rejected: { text: '已拒绝', type: 'danger' }
}

const approvalActionMap = {
  submit: '提交审批',
  approve: '审批通过',
  reject: '审批拒绝'
}

const getStatusText = (status) => statusMap[status]?.text || status
const getStatusType = (status) => statusMap[status]?.type || 'info'
const getApprovalActionText = (action) => approvalActionMap[action] || action

const getActionType = (action) => {
  if (action === 'approve') return 'success'
  if (action === 'reject') return 'danger'
  return 'primary'
}

const formatDateTime = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const approvalRecords = computed(() => {
  return approval.value?.records || []
})

const currentStep = computed(() => {
  if (!approval.value) return 0
  if (approval.value.status === 'approved') return approval.value.totalSteps
  if (approval.value.status === 'rejected') return approval.value.step
  return approval.value.step - 1
})

const fetchApproval = async () => {
  loading.value = true
  try {
    const res = await getApprovalDetail(approvalId)
    approval.value = res.data
  } catch (error) {
    console.error('获取审批详情失败:', error)
    ElMessage.error('获取审批详情失败')
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/approvals/pending')
}

const goToContractDetail = () => {
  if (approval.value?.contractId) {
    router.push(`/contracts/detail/${approval.value.contractId}`)
  }
}

const handleApprove = () => {
  approveForm.comment = ''
  approveDialogVisible.value = true
}

const confirmApprove = async () => {
  try {
    await approveApproval(approvalId, {
      comment: approveForm.comment
    })
    ElMessage.success('审批通过')
    approveDialogVisible.value = false
    fetchApproval()
  } catch (error) {
    console.error('审批失败:', error)
  }
}

const handleReject = () => {
  rejectForm.comment = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  try {
    if (!rejectForm.comment) {
      ElMessage.warning('请输入拒绝原因')
      return
    }
    await rejectApproval(approvalId, {
      comment: rejectForm.comment
    })
    ElMessage.success('已拒绝')
    rejectDialogVisible.value = false
    fetchApproval()
  } catch (error) {
    console.error('拒绝失败:', error)
  }
}

onMounted(() => {
  fetchApproval()
})
</script>
