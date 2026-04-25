<template>
  <div class="page-container">
    <div class="page-header">
      <h3 class="page-title">合同归档</h3>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="已归档" value="archived" />
            <el-option label="已恢复" value="restored" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="归档编号/合同编号/合同标题"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="归档时间">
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

    <el-table :data="tableData" style="width: 100%" v-loading="loading" row-key="id">
      <el-table-column prop="archiveNo" label="归档编号" width="180" />
      <el-table-column prop="contractNo" label="合同编号" width="180" />
      <el-table-column prop="title" label="合同标题" min-width="200" />
      <el-table-column prop="category" label="合同分类" width="120" />
      <el-table-column prop="partyA" label="甲方" width="120" />
      <el-table-column prop="partyB" label="乙方" width="120" />
      <el-table-column prop="amount" label="合同金额" width="140">
        <template #default="{ row }">
          <span style="font-weight: 600; color: #F56C6C">
            ¥{{ formatMoney(row.amount) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="performanceProgress" label="履约进度" width="120">
        <template #default="{ row }">
          <el-progress
            :percentage="row.performanceProgress || 0"
            :status="row.performanceProgress >= 100 ? 'success' : ''"
            :stroke-width="8"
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
      <el-table-column prop="archiveTime" label="归档时间" width="160">
        <template #default="{ row }">
          {{ formatDateTime(row.archiveTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="archivedBy" label="归档人" width="100" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" link @click="goToDetail(row.id)">
              详情
            </el-button>
            <el-button 
              type="warning" 
              link 
              v-if="row.status === 'archived'"
              @click="handleRestore(row)"
            >
              恢复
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getArchiveList, restoreArchive } from '@/api/archive'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const tableData = ref([])

const searchForm = reactive({
  status: '',
  keyword: '',
  dateRange: null
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const statusMap = {
  archived: { text: '已归档', type: 'success' },
  restored: { text: '已恢复', type: 'info' }
}

const getStatusText = (status) => statusMap[status]?.text || status
const getStatusType = (status) => statusMap[status]?.type || 'info'

const formatMoney = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const formatDateTime = (date) => {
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
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const res = await getArchiveList(params)
    tableData.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    console.error('获取归档列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
  searchForm.keyword = ''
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

const goToDetail = (id) => {
  router.push(`/archives/detail/${id}`)
}

const handleRestore = async (row) => {
  try {
    await ElMessageBox.confirm('确定要恢复该归档合同吗？', '恢复确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await restoreArchive(row.id)
    ElMessage.success('恢复成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('恢复失败:', error)
    }
  }
}

onMounted(() => {
  fetchData()
})
</script>
