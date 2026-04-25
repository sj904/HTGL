import request from '@/utils/request'

export function getPerformancePlans(params) {
  return request({
    url: '/performances/plans',
    method: 'get',
    params
  })
}

export function getPerformancePlanDetail(id) {
  return request({
    url: `/performances/plans/${id}`,
    method: 'get'
  })
}

export function createPerformancePlan(data) {
  return request({
    url: '/performances/plans',
    method: 'post',
    data
  })
}

export function updatePerformancePlan(id, data) {
  return request({
    url: `/performances/plans/${id}`,
    method: 'put',
    data
  })
}

export function getPerformanceRecords(params) {
  return request({
    url: '/performances/records',
    method: 'get',
    params
  })
}

export function createPerformanceRecord(data) {
  return request({
    url: '/performances/records',
    method: 'post',
    data
  })
}
