import request from '@/utils/request'

export function getContractList(params) {
  return request({
    url: '/contracts',
    method: 'get',
    params
  })
}

export function getContractDetail(id) {
  return request({
    url: `/contracts/${id}`,
    method: 'get'
  })
}

export function createContract(data) {
  return request({
    url: '/contracts',
    method: 'post',
    data
  })
}

export function updateContract(id, data) {
  return request({
    url: `/contracts/${id}`,
    method: 'put',
    data
  })
}

export function deleteContract(id) {
  return request({
    url: `/contracts/${id}`,
    method: 'delete'
  })
}

export function generateContract(id, data) {
  return request({
    url: `/contracts/${id}/generate`,
    method: 'post',
    data
  })
}
