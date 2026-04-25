<template>
  <div class="page-container">
    <div class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="page-title">
          <el-button type="text" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          新建合同
        </h3>
        <div>
          <el-button @click="goBack">取消</el-button>
          <el-button type="primary" @click="handleSave">保存草稿</el-button>
          <el-button type="success" @click="handleSaveAndGenerate">保存并生成</el-button>
        </div>
      </div>
    </div>

    <el-steps :active="activeStep" align-center class="steps-container">
      <el-step title="选择模板" />
      <el-step title="填写信息" />
      <el-step title="预览合同" />
    </el-steps>

    <div v-if="activeStep === 0" class="form-container">
      <el-alert
        title="请选择一个合同模板，或创建空白合同"
        type="info"
        show-icon
        style="margin-bottom: 20px"
      />
      
      <el-row :gutter="20">
        <el-col :span="6" v-for="template in templates" :key="template.id">
          <el-card
            shadow="hover"
            class="template-card"
            :class="{ 'is-active': selectedTemplate?.id === template.id }"
            @click="selectTemplate(template)"
          >
            <template #header>
              <div class="template-header">
                <span class="template-name">{{ template.name }}</span>
                <el-tag v-if="template.isBuiltin" type="info" size="small">内置</el-tag>
              </div>
            </template>
            <div class="template-category">
              分类：{{ getCategoryText(template.category) }}
            </div>
            <div class="template-description">
              {{ template.description || '暂无描述' }}
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card
            shadow="hover"
            class="template-card"
            :class="{ 'is-active': selectedTemplate === null }"
            @click="selectTemplate(null)"
          >
            <template #header>
              <span class="template-name">空白合同</span>
            </template>
            <div class="template-description" style="text-align: center; padding: 40px 0;">
              <el-icon :size="48" color="#909399"><Plus /></el-icon>
              <div style="margin-top: 10px; color: #909399">从头创建合同</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <div style="margin-top: 20px; text-align: center;">
        <el-button type="primary" :disabled="!selectedTemplate && selectedTemplate !== null" @click="nextStep">
          下一步
        </el-button>
      </div>
    </div>

    <div v-else-if="activeStep === 1" class="form-container">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form :model="contractForm" :rules="rules" ref="contractFormRef" label-width="120px">
            <el-form-item label="合同标题" prop="title">
              <el-input v-model="contractForm.title" placeholder="请输入合同标题" />
            </el-form-item>
            <el-form-item label="甲方" prop="partyA">
              <el-input v-model="contractForm.partyA" placeholder="请输入甲方名称" />
            </el-form-item>
            <el-form-item label="乙方" prop="partyB">
              <el-input v-model="contractForm.partyB" placeholder="请输入乙方名称" />
            </el-form-item>
            <el-form-item label="合同金额" prop="amount">
              <el-input-number
                v-model="contractForm.amount"
                :precision="2"
                :min="0"
                style="width: 100%"
                placeholder="请输入合同金额"
              />
            </el-form-item>
            <el-form-item label="开始日期">
              <el-date-picker
                v-model="contractForm.startDate"
                type="date"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                placeholder="选择开始日期"
              />
            </el-form-item>
            <el-form-item label="结束日期">
              <el-date-picker
                v-model="contractForm.endDate"
                type="date"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                placeholder="选择结束日期"
              />
            </el-form-item>
          </el-form>

          <el-divider content-position="left">模板变量</el-divider>
          
          <el-form label-width="120px" v-if="selectedTemplate?.variables?.length > 0">
            <el-form-item
              v-for="variable in selectedTemplate.variables"
              :key="variable.name"
              :label="variable.label"
            >
              <el-input
                v-if="variable.type === 'text'"
                v-model="variableValues[variable.name]"
                :placeholder="`请输入${variable.label}`"
              />
              <el-input-number
                v-else-if="variable.type === 'number'"
                v-model="variableValues[variable.name]"
                style="width: 100%"
              />
              <el-date-picker
                v-else-if="variable.type === 'date'"
                v-model="variableValues[variable.name]"
                type="date"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
              <el-input
                v-else-if="variable.type === 'textarea'"
                v-model="variableValues[variable.name]"
                type="textarea"
                :rows="3"
                :placeholder="`请输入${variable.label}`"
              />
            </el-form-item>
          </el-form>
          <el-empty v-else description="当前模板无需填写额外变量" />
        </el-col>

        <el-col :span="12">
          <el-card>
            <template #header>
              <span>实时预览</span>
            </template>
            <div class="preview-container" v-html="previewContent">
            </div>
          </el-card>
        </el-col>
      </el-row>

      <div style="margin-top: 20px; text-align: center;">
        <el-button @click="prevStep">上一步</el-button>
        <el-button type="primary" @click="nextStep">下一步</el-button>
      </div>
    </div>

    <div v-else-if="activeStep === 2" class="form-container">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card>
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>合同内容</span>
                <el-switch
                  v-model="editMode"
                  active-text="编辑"
                  inactive-text="预览"
                />
              </div>
            </template>
            <el-input
              v-if="editMode"
              v-model="contractForm.content"
              type="textarea"
              :rows="30"
              placeholder="请输入合同内容（支持Markdown）"
            />
            <div v-else class="preview-container" v-html="previewContent">
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card>
            <template #header>
              <span>合同信息</span>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="合同标题">
                {{ contractForm.title }}
              </el-descriptions-item>
              <el-descriptions-item label="使用模板">
                {{ selectedTemplate?.name || '空白合同' }}
              </el-descriptions-item>
              <el-descriptions-item label="甲方">
                {{ contractForm.partyA }}
              </el-descriptions-item>
              <el-descriptions-item label="乙方">
                {{ contractForm.partyB }}
              </el-descriptions-item>
              <el-descriptions-item label="合同金额">
                ¥{{ formatMoney(contractForm.amount) }}
              </el-descriptions-item>
              <el-descriptions-item label="开始日期">
                {{ contractForm.startDate || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="结束日期">
                {{ contractForm.endDate || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
      </el-row>

      <div style="margin-top: 20px; text-align: center;">
        <el-button @click="prevStep">上一步</el-button>
        <el-button type="primary" @click="handleSave">保存草稿</el-button>
        <el-button type="success" @click="handleSaveAndSubmit">保存并提交审批</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getTemplateList } from '@/api/template'
import { createContract } from '@/api/contract'
import { submitApproval } from '@/api/approval'
import { marked } from 'marked'

const router = useRouter()

const activeStep = ref(0)
const templates = ref([])
const selectedTemplate = ref(null)
const editMode = ref(false)
const contractFormRef = ref(null)

const contractForm = reactive({
  title: '',
  partyA: '',
  partyB: '',
  amount: 0,
  startDate: '',
  endDate: '',
  content: '',
  variables: {}
})

const variableValues = reactive({})

const rules = {
  title: [{ required: true, message: '请输入合同标题', trigger: 'blur' }],
  partyA: [{ required: true, message: '请输入甲方名称', trigger: 'blur' }],
  partyB: [{ required: true, message: '请输入乙方名称', trigger: 'blur' }]
}

const categoryMap = {
  purchase: '采购',
  sales: '销售',
  service: '服务',
  lease: '租赁',
  other: '其他'
}

const getCategoryText = (category) => categoryMap[category] || category

const formatMoney = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const previewContent = computed(() => {
  let content = contractForm.content || ''
  if (selectedTemplate && !content) {
    content = selectedTemplate.content || ''
  }
  
  content = content.replace(/{{title}}/g, contractForm.title || '')
  content = content.replace(/{{partyA}}/g, contractForm.partyA || '')
  content = content.replace(/{{partyB}}/g, contractForm.partyB || '')
  content = content.replace(/{{amount}}/g, formatMoney(contractForm.amount))
  
  for (const key in variableValues) {
    const regex = new RegExp(`{{${key}}}`, 'g')
    content = content.replace(regex, variableValues[key] || '')
  }
  
  try {
    return marked(content)
  } catch (e) {
    return content
  }
})

watch(selectedTemplate, (val) => {
  if (val && val.variables) {
    val.variables.forEach(v => {
      variableValues[v.name] = v.defaultValue || ''
    })
  }
})

const fetchTemplates = async () => {
  try {
    const res = await getTemplateList({ pageSize: 100, isBuiltin: true })
    templates.value = res.data?.list || []
  } catch (error) {
    console.error('获取模板列表失败:', error)
  }
}

const selectTemplate = (template) => {
  selectedTemplate.value = template
  if (template) {
    contractForm.title = template.name
    contractForm.content = template.content
  } else {
    contractForm.content = ''
  }
}

const goBack = () => {
  router.push('/contracts/list')
}

const nextStep = () => {
  if (activeStep.value < 2) {
    if (activeStep.value === 1) {
      contractForm.variables = { ...variableValues }
    }
    activeStep.value++
  }
}

const prevStep = () => {
  if (activeStep.value > 0) {
    activeStep.value--
  }
}

const handleSave = async () => {
  try {
    const data = {
      templateId: selectedTemplate?.id,
      ...contractForm,
      variables: { ...variableValues }
    }
    
    await createContract(data)
    ElMessage.success('保存成功')
    router.push('/contracts/list')
  } catch (error) {
    console.error('保存失败:', error)
  }
}

const handleSaveAndGenerate = async () => {
  try {
    const data = {
      templateId: selectedTemplate?.id,
      ...contractForm,
      variables: { ...variableValues }
    }
    
    const res = await createContract(data)
    ElMessage.success('合同已生成并保存')
    router.push(`/contracts/edit/${res.data.id}`)
  } catch (error) {
    console.error('生成失败:', error)
  }
}

const handleSaveAndSubmit = async () => {
  try {
    const data = {
      templateId: selectedTemplate?.id,
      ...contractForm,
      variables: { ...variableValues }
    }
    
    const createRes = await createContract(data)
    
    await submitApproval({
      contractId: createRes.data.id,
      title: `审批：${contractForm.title}`,
      totalSteps: 3
    })
    
    ElMessage.success('合同已提交审批')
    router.push('/contracts/list')
  } catch (error) {
    console.error('提交失败:', error)
  }
}

onMounted(() => {
  fetchTemplates()
})
</script>

<style scoped>
.template-card {
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 20px;
}

.template-card:hover {
  transform: translateY(-5px);
}

.template-card.is-active {
  border: 2px solid #409EFF;
}

.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.template-name {
  font-weight: 600;
  color: #303133;
}

.template-category {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.template-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}
</style>
