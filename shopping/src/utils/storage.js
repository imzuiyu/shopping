// 本地化——vuex持久化存储用户信息
// 约定一个通用的键名
const INFO_KEY = 'hm_shopping_info'
const HISTORY_KEY = 'hm_history_list'

// 序列化是指将复杂数据结构（如对象、数组、字典等）转换为可存储或可传输的格式（通常是字符串）的过程
// 获取个人信息
export const getInfo = () => {
  const defaultObj = { token: '', userId: '' }
  const result = localStorage.getItem(INFO_KEY)
  // 本地有就返回本地，没有就返回默认值
  // 使用 JSON.parse() 方法将数据转换为 JavaScript 对象
  return result ? JSON.parse(result) : defaultObj
}
// 设置个人信息
export const setInfo = (info) => {
  // 向本地存储中添加或修改一条数据
  // 序列化 —— JSON.stringify(info) 将对象转为字符串后存储，因为 localStorage 只能直接存储字符串
  localStorage.setItem(INFO_KEY, JSON.stringify(info))
}
// 移除个人信息
export const removeInfo = () => {
  localStorage.removeItem(INFO_KEY)
}

// 获取搜索历史
export const getHistory = () => {
  const result = localStorage.getItem(HISTORY_KEY)
  return result ? JSON.parse(result) : []
}

// 设置搜索历史
export const setHistory = (arr) => {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(arr))
}
