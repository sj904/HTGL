<template>
  <div class="page-container">
    <div class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">模板列表</h3>
        <div>
          <el-button @click="goToCreateContract">
            <el-icon><Document /></el-icon>
            使用模板创建合同
          </el-button>
        </div>
      </div>
    </div>

    <el-row :gutter="20">
      <el-col :span="6" v-for="template in templates" :key="template.id">
        <el-card shadow="hover" class="template-card">
          <template #header>
            <div class="template-header">
              <span class="template-name">{{ template.name }}</span>
              <div>
                <el-tag v-if="template.isBuiltin" type="info" size="small" style="margin-right: 8px">
                  内置
                </el-tag>
                <el-tag :type="getCategoryType(template.category)" size="small">
                  {{ getCategoryText(template.category) }}
                </el-tag>
              </div>
            </div>
          </template>
          <div class="template-description">
            {{ template.description || '暂无描述' }}
          </div>
          <div class="template-stats">
            <span style="color: #909399; font-size: 12px">
              变量数：{{ template.variables?.length || 0 }} 个
            </span>
          </div>
          <el-divider style="margin: 15px 0" />
          <div class="template-actions">
            <el-button type="primary" link @click="goToCreateFromTemplate(template)">
              使用模板
            </el-button>
            <el-button type="primary" link @click="goToDetail(template)">
              查看详情
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-empty v-if="templates.length === 0" description="暂无模板" />

    <el-dialog
      v-model="detailDialogVisible"
      :title="currentTemplate?.name"
      width="800px"
    >
      <el-descriptions :column="2" border style="margin-bottom: 20px">
        <el-descriptions-item label="模板分类">
          <el-tag :type="getCategoryType(currentTemplate?.category)">
            {{ getCategoryText(currentTemplate?.category) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否内置">
          <el-tag :type="currentTemplate?.isBuiltin ? 'info' : 'success'">
            {{ currentTemplate?.isBuiltin ? '内置模板' : '自定义模板' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">
          {{ currentTemplate?.description || '暂无描述' }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">模板变量</el-divider>
      <el-table :data="currentTemplate?.variables || []" style="margin-bottom: 20px">
        <el-table-column prop="name" label="变量名" width="200" />
        <el-table-column prop="label" label="显示名" width="150" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ getVariableTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="defaultValue" label="默认值" />
      </el-table>

      <el-divider content-position="left">模板内容预览</el-divider>
      <div class="preview-container" v-html="templatePreview">
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="goToCreateFromTemplate(currentTemplate)">
          使用此模板创建合同
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getTemplateList } from '@/api/template'
import { marked } from 'marked'

const router = useRouter()

const templates = ref([])
const detailDialogVisible = ref(false)
const currentTemplate = ref(null)

const categoryMap = {
  purchase: { text: '采购', type: 'warning' },
  sales: { text: '销售', type: 'success' },
  service: { text: '服务', type: 'primary' },
  lease: { text: '租赁', type: 'danger' },
  other: { text: '其他', type: 'info' }
}

const variableTypeMap = {
  text: '文本',
  number: '数字',
  date: '日期',
  textarea: '多行文本'
}

const getCategoryText = (category) => categoryMap[category]?.text || category
const getCategoryType = (category) => categoryMap[category]?.type || 'info'
const getVariableTypeText = (type) => variableTypeMap[type] || type

const templatePreview = computed(() => {
  if (!currentTemplate.value?.content) return ''
  try {
    return marked(currentTemplate.value.content)
  } catch (e) {
    return currentTemplate.value.content
  }
})

const fetchTemplates = async () => {
  try {
    const res = await getTemplateList({ pageSize: 100 })
    templates.value = res.data?.list || []
  } catch (error) {
    console.error('获取模板列表失败:', error)
  }
}

const goToCreateContract = () => {
  router.push('/contracts/create')
}

const goToCreateFromTemplate = (template) => {
  if (template) {
    router.push({
      path: '/contracts/create',
      query: { templateId: template.id }
    })
  } else {
    router.push('/contracts/create')
  }
  detailDialogVisible.value = false
}

const goToDetail = (template) => {
  currentTemplate.value = template
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchTemplates()
})
</script>

<style scoped>
.template-card {
  margin-bottom: 20px;
  transition: all 0.3s;
}

.template-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-name {
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.template-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  min-height: 60px;
}

.template-stats {
  margin-top: 10px;
}

.template-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
