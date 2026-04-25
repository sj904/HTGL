import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/App.vue'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '工作台' }
  },
  {
    path: '/contracts',
    redirect: '/contracts/list'
  },
  {
    path: '/contracts/list',
    name: 'ContractList',
    component: () => import('@/views/contracts/List.vue'),
    meta: { title: '合同列表' }
  },
  {
    path: '/contracts/create',
    name: 'ContractCreate',
    component: () => import('@/views/contracts/Create.vue'),
    meta: { title: '新建合同' }
  },
  {
    path: '/contracts/edit/:id',
    name: 'ContractEdit',
    component: () => import('@/views/contracts/Edit.vue'),
    meta: { title: '编辑合同' }
  },
  {
    path: '/contracts/detail/:id',
    name: 'ContractDetail',
    component: () => import('@/views/contracts/Detail.vue'),
    meta: { title: '合同详情' }
  },
  {
    path: '/templates',
    redirect: '/templates/list'
  },
  {
    path: '/templates/list',
    name: 'TemplateList',
    component: () => import('@/views/templates/List.vue'),
    meta: { title: '模板列表' }
  },
  {
    path: '/templates/detail/:id',
    name: 'TemplateDetail',
    component: () => import('@/views/templates/Detail.vue'),
    meta: { title: '模板详情' }
  },
  {
    path: '/approvals',
    redirect: '/approvals/pending'
  },
  {
    path: '/approvals/pending',
    name: 'ApprovalPending',
    component: () => import('@/views/approvals/Pending.vue'),
    meta: { title: '待我审批' }
  },
  {
    path: '/approvals/history',
    name: 'ApprovalHistory',
    component: () => import('@/views/approvals/History.vue'),
    meta: { title: '审批历史' }
  },
  {
    path: '/approvals/detail/:id',
    name: 'ApprovalDetail',
    component: () => import('@/views/approvals/Detail.vue'),
    meta: { title: '审批详情' }
  },
  {
    path: '/performance',
    redirect: '/performance/plans'
  },
  {
    path: '/performance/plans',
    name: 'PerformancePlans',
    component: () => import('@/views/performance/Plans.vue'),
    meta: { title: '履约计划' }
  },
  {
    path: '/performance/records',
    name: 'PerformanceRecords',
    component: () => import('@/views/performance/Records.vue'),
    meta: { title: '履约记录' }
  },
  {
    path: '/archives',
    name: 'Archives',
    component: () => import('@/views/archives/List.vue'),
    meta: { title: '合同归档' }
  },
  {
    path: '/archives/detail/:id',
    name: 'ArchiveDetail',
    component: () => import('@/views/archives/Detail.vue'),
    meta: { title: '归档详情' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 合同管理系统` : '合同管理系统'
  next()
})

export default router
