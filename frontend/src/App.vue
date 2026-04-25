<template>
  <el-container class="app-container">
    <el-header class="app-header">
      <div class="header-left">
        <h2 class="app-title">
          <el-icon><Document /></el-icon>
          合同管理系统
        </h2>
      </div>
      <div class="header-right">
        <el-dropdown>
          <span class="user-info">
            <el-avatar :size="32" icon="UserFilled" />
            <span class="username">管理员</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>个人设置</el-dropdown-item>
              <el-dropdown-item divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    
    <el-container>
      <el-aside width="220px" class="app-aside">
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
          router
        >
          <el-menu-item index="/dashboard">
            <el-icon><DataAnalysis /></el-icon>
            <span>工作台</span>
          </el-menu-item>
          <el-sub-menu index="contracts">
            <template #title>
              <el-icon><Document /></el-icon>
              <span>合同管理</span>
            </template>
            <el-menu-item index="/contracts/list">合同列表</el-menu-item>
            <el-menu-item index="/contracts/create">新建合同</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="templates">
            <template #title>
              <el-icon><Collection /></el-icon>
              <span>模板管理</span>
            </template>
            <el-menu-item index="/templates/list">模板列表</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="approvals">
            <template #title>
              <el-icon><EditPen /></el-icon>
              <span>审批管理</span>
            </template>
            <el-menu-item index="/approvals/pending">待我审批</el-menu-item>
            <el-menu-item index="/approvals/history">审批历史</el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="performance">
            <template #title>
              <el-icon><TrendCharts /></el-icon>
              <span>履约管理</span>
            </template>
            <el-menu-item index="/performance/plans">履约计划</el-menu-item>
            <el-menu-item index="/performance/records">履约记录</el-menu-item>
          </el-sub-menu>
          <el-menu-item index="/archives">
            <el-icon><FolderOpened /></el-icon>
            <span>合同归档</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const activeMenu = computed(() => {
  return route.path
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif;
  background-color: #f0f2f5;
}

.app-container {
  height: 100vh;
}

.app-header {
  background: linear-gradient(135deg, #409EFF 0%, #1E6EB6 100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.header-left {
  display: flex;
  align-items: center;
}

.app-title {
  color: #fff;
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fff;
  cursor: pointer;
}

.username {
  font-size: 14px;
}

.app-aside {
  background-color: #304156;
}

.sidebar-menu {
  border-right: none;
}

.app-main {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}

.page-container {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.page-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.search-bar {
  margin-bottom: 20px;
}

.status-tag {
  margin-right: 8px;
}

.progress-bar {
  width: 100%;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.form-container {
  max-width: 1000px;
}

.preview-container {
  background: #fafafa;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 30px;
  min-height: 400px;
}

.preview-container h1 {
  text-align: center;
  font-size: 24px;
  margin-bottom: 20px;
}

.preview-container h2 {
  font-size: 18px;
  margin-top: 20px;
  margin-bottom: 10px;
  color: #303133;
}

.preview-container p {
  line-height: 1.8;
  text-indent: 2em;
  margin-bottom: 10px;
}

.preview-container table {
  width: 100%;
  border-collapse: collapse;
  margin: 15px 0;
}

.preview-container table th,
.preview-container table td {
  border: 1px solid #dcdfe6;
  padding: 10px;
  text-align: center;
}

.preview-container table th {
  background-color: #f5f7fa;
  font-weight: 600;
}

.steps-container {
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.timeline-container {
  padding: 20px;
}

.card-summary {
  margin-bottom: 20px;
}

.summary-item {
  text-align: center;
  padding: 20px;
}

.summary-value {
  font-size: 28px;
  font-weight: 600;
  color: #409EFF;
}

.summary-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}
</style>
