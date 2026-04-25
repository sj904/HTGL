<template>
  <div class="page-container">
    <div class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">履约记录</h3>
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          新建记录
        </el-button>
      </div>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" clearable>
            <el-option label="付款" value="payment" />
            <el-option label="交货" value="delivery" />
            <el-option label="服务" value="service" />
            <el-option label="验收" value="inspection" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="记录标题"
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
      <el-table-column prop="recordNo" label="记录编号" width="180" />
      <el-table-column prop="title" label="记录标题" min-width="200" />
      <el-table-column prop="contract.title" label="合同标题" min-width="200">
        <template #default="{ row }">
          <el-button type="primary" link @click="goToContractDetail(row.contractId)">
            {{ row.contract?.title || '-' }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="type" label="记录类型" width="100">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.type)" size="small">
            {{ getTypeText(row.type) }}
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
      v-model="createDialogVisible"
      title="新建履约记录"
      width="600px"
    >
      <el-form :model="recordForm" :rules="recordRules" ref="recordFormRef" label-width="100px">
        <el-form-item label="关联合同" prop="contractId">
          <el-select
            v-model="recordForm.contractId"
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
        <el-form-item label="履约计划">
          <el-select
            v-model="recordForm.planId"
            placeholder="请选择履约计划（可选）"
            filterable
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="plan in plans"
              :key="plan.id"
              :label="`${plan.planNo} - ${plan.title}`"
              :value="plan.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="记录标题" prop="title">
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
            :rows="3"
            placeholder="请输入描述（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRecord">确认创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getPerformanceRecords, createPerformanceRecord, getPerformancePlans } from '@/api/performance'
import { getContractList } from '@/api/contract'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const contracts = ref([])
const plans = ref([])
const createDialogVisible = ref(false)
const recordFormRef = ref(null)

const searchForm = reactive({
  type: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const recordForm = reactive({
  contractId: '',
  planId: '',
  title: '',
  type: 'other',
  amount: 0,
  progressUpdate: 0,
  recordDate: dayjs().format('YYYY-MM-DD'),
  description: ''
})

const recordRules = {
  contractId: [{ required: true, message: '请选择合同', trigger: 'change' }],
  title: [{ required: true, message: '请输入记录标题', trigger: 'blur' }]
}

const typeMap = {
  payment: { text: '付款', type: 'success' },
  delivery: { text: '交货', type: 'primary' },
  service: { text: '服务', type: 'warning' },
  inspection: { text: '验收', type: 'info' },
  other: { text: '其他', type: 'info' }
}

const getTypeText = (type) => typeMap[type]?.text || type
const getTypeTagType = (type) => typeMap[type]?.type || 'info'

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
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getPerformanceRecords(params)
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    console.error('获取履约记录列表失败:', error)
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

const fetchPlans = async (contractId) => {
  try {
    const res = await getPerformancePlans({ contractId, pageSize: 100 })
    plans.value = res.data?.list || []
  } catch (error) {
    console.error('获取履约计划列表失败:', error)
  }
}

watch(() => recordForm.contractId, (newVal) => {
  if (newVal) {
    fetchPlans(newVal)
  } else {
    plans.value = []
  }
})

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.type = ''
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
  recordForm.contractId = ''
  recordForm.planId = ''
  recordForm.title = ''
  recordForm.type = 'other'
  recordForm.amount = 0
  recordForm.progressUpdate = 0
  recordForm.recordDate = dayjs().format('YYYY-MM-DD')
  recordForm.description = ''
  plans.value = []
  createDialogVisible.value = true
}

const submitRecord = async () => {
  try {
    await recordFormRef.value?.validate()
    await createPerformanceRecord({ ...recordForm })
    ElMessage.success('创建成功')
    createDialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error('创建失败:', error)
  }
}

onMounted(() => {
  fetchData()
  fetchContracts()
})
</script>
