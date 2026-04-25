import request from '@/utils/request'

export function getArchiveList(params) {
  return request({
    url: '/archives',
    method: 'get',
    params
  })
}

export function getArchiveDetail(id) {
  return request({
    url: `/archives/${id}`,
    method: 'get'
  })
}

export function createArchive(data) {
  return request({
    url: '/archives',
    method: 'post',
    data
  })
}

export function restoreArchive(id, data) {
  return request({
    url: `/archives/${id}/restore`,
    method: 'post',
    data
  })
}
