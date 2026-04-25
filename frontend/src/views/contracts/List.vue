<template>
  <div class="page-container">
    <div class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">合同列表</h3>
        <el-button type="primary" @click="goToCreate">
          <el-icon><Plus /></el-icon>
          新建合同
        </el-button>
      </div>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="合同编号/标题/甲乙双方"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="待审批" value="pending_approval" />
            <el-option label="已审批" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="履约中" value="performing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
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
      <el-table-column prop="contractNo" label="合同编号" width="180" />
      <el-table-column prop="title" label="合同标题" min-width="200" />
      <el-table-column prop="templateName" label="合同模板" width="120" />
      <el-table-column prop="partyA" label="甲方" width="120" />
      <el-table-column prop="partyB" label="乙方" width="120" />
      <el-table-column prop="amount" label="合同金额" width="140">
        <template #default="{ row }">
          <span style="font-weight: 600; color: #F56C6C">
            ¥{{ formatMoney(row.amount) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="performanceProgress" label="履约进度" width="150">
        <template #default="{ row }">
          <el-progress
            :percentage="row.performanceProgress || 0"
            :status="row.performanceProgress >= 100 ? 'success' : ''"
            :stroke-width="10"
          />
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)" effect="light">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="160">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="goToDetail(row.id)">
              详情
            </el-button>
            <el-button 
              type="primary" 
              link 
              v-if="row.status === 'draft'"
              @click="goToEdit(row.id)"
            >
              编辑
            </el-button>
            <el-button 
              type="warning" 
              link 
              v-if="row.status === 'draft'"
              @click="handleSubmit(row)"
            >
              提交审批
            </el-button>
            <el-button 
              type="danger" 
              link 
              v-if="row.status === 'draft'"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
            <el-button 
              type="success" 
              link 
              v-if="row.status === 'approved' || row.status === 'performing'"
              @click="handleArchive(row)"
            >
              归档
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <div style="margin-top: 20px; text-align: right;">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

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
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getContractList, deleteContract } from '@/api/contract'
import { submitApproval } from '@/api/approval'
import { createArchive } from '@/api/archive'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const submitDialogVisible = ref(false)
const currentContract = ref(null)

const searchForm = reactive({
  keyword: '',
  status: '',
  dateRange: null
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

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

const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const res = await getContractList(params)
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    console.error('获取合同列表失败:', error)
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
  searchForm.status = ''
  searchForm.dateRange = null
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

const goToCreate = () => router.push('/contracts/create')
const goToEdit = (id) => router.push(`/contracts/edit/${id}`)
const goToDetail = (id) => router.push(`/contracts/detail/${id}`)

const handleSubmit = (row) => {
  currentContract.value = row
  submitForm.title = `审批：${row.title}`
  submitForm.remark = ''
  submitDialogVisible.value = true
}

const confirmSubmit = async () => {
  try {
    await submitApproval({
      contractId: currentContract.value.id,
      title: submitForm.title,
      totalSteps: submitForm.totalSteps,
      remark: submitForm.remark
    })
    ElMessage.success('提交审批成功')
    submitDialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('提交审批失败:', error)
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该合同吗？此操作不可恢复。', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteContract(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

const handleArchive = async (row) => {
  try {
    await ElMessageBox.confirm('确定要归档该合同吗？', '归档确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })
    
    await createArchive({ contractId: row.id })
    ElMessage.success('归档成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('归档失败:', error)
    }
  }
}

onMounted(() => {
  fetchData()
})
</script>
