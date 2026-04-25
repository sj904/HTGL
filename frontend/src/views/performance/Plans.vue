<template>
  <div class="page-container">
    <div class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">履约计划</h3>
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          新建计划
        </el-button>
      </div>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="待执行" value="pending" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="已延期" value="delayed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="计划标题"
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

    <el-table :data="tableData" style="width: 100%" v-loading="loading" row-key="id">
      <el-table-column prop="planNo" label="计划编号" width="180" />
      <el-table-column prop="title" label="计划标题" min-width="200" />
      <el-table-column prop="contract.title" label="合同标题" min-width="200">
        <template #default="{ row }">
          <el-button type="primary" link @click="goToContractDetail(row.contractId)">
            {{ row.contract?.title || '-' }}
          </el-button>
        </template>
      </el-table-column>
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
      <el-table-column prop="progress" label="履约进度" width="200">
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
          <el-tag :type="getStatusType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="actualDate" label="实际日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.actualDate) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="openEditDialog(row)">
              编辑
            </el-button>
            <el-button type="success" link @click="openRecordDialog(row)">
              履约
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
      v-model="planDialogVisible"
      :title="isEdit ? '编辑履约计划' : '新建履约计划'"
      width="600px"
    >
      <el-form :model="planForm" :rules="planRules" ref="planFormRef" label-width="100px">
        <el-form-item label="关联合同" prop="contractId">
          <el-select
            v-model="planForm.contractId"
            placeholder="请选择合同"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="contract in contracts"
              :key="contract.id"
              :label="`${contract.contractNo} - ${contract.title}`"
              :value="contract.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="计划标题" prop="title">
          <el-input v-model="planForm.title" placeholder="请输入计划标题" />
        </el-form-item>
        <el-form-item label="计划描述">
          <el-input
            v-model="planForm.description"
            type="textarea"
            :rows="2"
            placeholder="请输入计划描述（可选）"
          />
        </el-form-item>
        <el-form-item label="计划日期" prop="plannedDate">
          <el-date-picker
            v-model="planForm.plannedDate"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            placeholder="选择计划日期"
          />
        </el-form-item>
        <el-form-item label="计划金额">
          <el-input-number
            v-model="planForm.plannedAmount"
            :precision="2"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="执行进度">
          <el-slider v-model="planForm.progress" :min="0" :max="100" :show-input="true" />
        </el-form-item>
        <el-form-item label="计划状态">
          <el-select v-model="planForm.status" style="width: 100%">
            <el-option label="待执行" value="pending" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="已延期" value="delayed" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="planDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPlan">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="recordDialogVisible"
      title="添加履约记录"
      width="500px"
    >
      <el-form :model="recordForm" label-width="100px">
        <el-form-item label="记录标题">
          <el-input v-model="recordForm.title" placeholder="请输入记录标题" />
        </el-form-item>
        <el-form-item label="记录类型">
          <el-select v-model="recordForm.type" style="width: 100%">
            <el-option label="付款" value="payment" />
            <el-option label="交货" value="delivery" />
            <el-option label="服务" value="service" />
            <el-option label="验收" value="inspection" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number
            v-model="recordForm.amount"
            :precision="2"
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="进度更新">
          <el-slider v-model="recordForm.progressUpdate" :min="0" :max="100" :show-input="true" />
        </el-form-item>
        <el-form-item label="记录日期">
          <el-date-picker
            v-model="recordForm.recordDate"
            type="date"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="recordForm.description"
            type="textarea"
            :rows="2"
            placeholder="请输入描述（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="recordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRecord">确认添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPerformancePlans, createPerformancePlan, updatePerformancePlan, createPerformanceRecord } from '@/api/performance'
import { getContractList } from '@/api/contract'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const contracts = ref([])
const planDialogVisible = ref(false)
const recordDialogVisible = ref(false)
const isEdit = ref(false)
const planFormRef = ref(null)
const currentPlan = ref(null)

const searchForm = reactive({
  status: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const planForm = reactive({
  contractId: '',
  title: '',
  description: '',
  plannedDate: dayjs().format('YYYY-MM-DD'),
  plannedAmount: 0,
  progress: 0,
  status: 'pending'
})

const recordForm = reactive({
  title: '',
  type: 'other',
  amount: 0,
  progressUpdate: 0,
  recordDate: dayjs().format('YYYY-MM-DD'),
  description: ''
})

const planRules = {
  contractId: [{ required: true, message: '请选择合同', trigger: 'change' }],
  title: [{ required: true, message: '请输入计划标题', trigger: 'blur' }],
  plannedDate: [{ required: true, message: '请选择计划日期', trigger: 'change' }]
}

const statusMap = {
  pending: { text: '待执行', type: 'info' },
  in_progress: { text: '进行中', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  delayed: { text: '已延期', type: 'warning' },
  cancelled: { text: '已取消', type: 'danger' }
}

const getStatusText = (status) => statusMap[status]?.text || status
const getStatusType = (status) => statusMap[status]?.type || 'info'

const formatMoney = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getPerformancePlans(params)
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    console.error('获取履约计划列表失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchContracts = async () => {
  try {
    const res = await getContractList({ pageSize: 100, status: 'approved,performing' })
    contracts.value = res.data?.list || []
  } catch (error) {
    console.error('获取合同列表失败:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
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

const goToContractDetail = (id) => {
  router.push(`/contracts/detail/${id}`)
}

const openCreateDialog = () => {
  isEdit.value = false
  currentPlan.value = null
  planForm.contractId = ''
  planForm.title = ''
  planForm.description = ''
  planForm.plannedDate = dayjs().format('YYYY-MM-DD')
  planForm.plannedAmount = 0
  planForm.progress = 0
  planForm.status = 'pending'
  planDialogVisible.value = true
}

const openEditDialog = (row) => {
  isEdit.value = true
  currentPlan.value = row
  planForm.contractId = row.contractId
  planForm.title = row.title
  planForm.description = row.description || ''
  planForm.plannedDate = row.plannedDate ? dayjs(row.plannedDate).format('YYYY-MM-DD') : ''
  planForm.plannedAmount = Number(row.plannedAmount)
  planForm.progress = row.progress || 0
  planForm.status = row.status
  planDialogVisible.value = true
}

const submitPlan = async () => {
  try {
    await planFormRef.value?.validate()
    
    if (isEdit.value && currentPlan.value) {
      await updatePerformancePlan(currentPlan.value.id, { ...planForm })
      ElMessage.success('更新成功')
    } else {
      await createPerformancePlan({ ...planForm })
      ElMessage.success('创建成功')
    }
    
    planDialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

const openRecordDialog = (row) => {
  currentPlan.value = row
  recordForm.title = `履约记录：${row.title}`
  recordForm.type = 'other'
  recordForm.amount = 0
  recordForm.progressUpdate = 0
  recordForm.recordDate = dayjs().format('YYYY-MM-DD')
  recordForm.description = ''
  recordDialogVisible.value = true
}

const submitRecord = async () => {
  try {
    await createPerformanceRecord({
      contractId: currentPlan.value.contractId,
      planId: currentPlan.value.id,
      ...recordForm
    })
    ElMessage.success('添加成功')
    recordDialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('添加履约记录失败:', error)
  }
}

onMounted(() => {
  fetchData()
  fetchContracts()
})
</script>
