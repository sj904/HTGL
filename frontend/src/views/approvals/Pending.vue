<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">待我审批</h3>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="审批标题/合同编号"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table :data="tableData" style="width: 100%" v-loading="loading">
      <el-table-column prop="approvalNo" label="审批编号" width="180" />
      <el-table-column prop="title" label="审批标题" min-width="200" />
      <el-table-column prop="contract.contractNo" label="合同编号" width="180">
        <template #default="{ row }">
          {{ row.contract?.contractNo || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="contract.title" label="合同标题" min-width="200">
        <template #default="{ row }">
          {{ row.contract?.title || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="step" label="审批进度" width="150">
        <template #default="{ row }">
          <el-progress
            :percentage="Math.round((row.step / row.totalSteps) * 100)"
            :stroke-width="10"
          >
            <template #default="{ percentage }">
              第{{ row.step }}步/共{{ row.totalSteps }}步
            </template>
          </el-progress>
        </template>
      </el-table-column>
      <el-table-column prop="currentApprover" label="当前审批人" width="120" />
      <el-table-column prop="submitter" label="提交人" width="100" />
      <el-table-column prop="createdAt" label="提交时间" width="160">
        <template #default="{ row }">
          {{ formatDateTime(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="goToDetail(row.id)">
              详情
            </el-button>
            <el-button type="success" link @click="handleApprove(row)">
              通过
            </el-button>
            <el-button type="danger" link @click="handleReject(row)">
              拒绝
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <div style="margin-top: 20px; text-align: right;">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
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
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getApprovalList, approveApproval, rejectApproval } from '@/api/approval'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const approveDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const currentApproval = ref(null)

const searchForm = reactive({
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const approveForm = reactive({
  comment: ''
})

const rejectForm = reactive({
  comment: ''
})

const formatDateTime = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      status: 'approving'
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getApprovalList(params)
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    console.error('获取待审批列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.keyword = ''
  pagination.page = 1
  fetchData()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchData()
}

const handleCurrentChange = (val) => {
  pagination.page = val
  fetchData()
}

const goToDetail = (id) => {
  router.push(`/approvals/detail/${id}`)
}

const handleApprove = (row) => {
  currentApproval.value = row
  approveForm.comment = ''
  approveDialogVisible.value = true
}

const confirmApprove = async () => {
  try {
    await approveApproval(currentApproval.value.id, {
      comment: approveForm.comment
    })
    ElMessage.success('审批通过')
    approveDialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('审批失败:', error)
  }
}

const handleReject = (row) => {
  currentApproval.value = row
  rejectForm.comment = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  try {
    if (!rejectForm.comment) {
      ElMessage.warning('请输入拒绝原因')
      return
    }
    await rejectApproval(currentApproval.value.id, {
      comment: rejectForm.comment
    })
    ElMessage.success('已拒绝')
    rejectDialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('拒绝失败:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>
