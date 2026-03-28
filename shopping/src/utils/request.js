import axios from 'axios'
import store from '@/store'
import { Toast } from 'vant'
// 创建 axios 实例，将来对创建出来的实例，进行自定义配置
// 好处:不会污染原始的 axios 实例
const instance = axios.create({
  baseURL: 'http://smart-shop.itheima.net/index.php?s=/api',
  timeout: 5000
})

// 自定义配置 - 请求/响应 拦截器
// 添加请求拦截器
instance.interceptors.request.use(
  function (config) {
  // 在发送请求之前做些什么
  // 请求时开启loading，禁止背景点击（防止router跳转到首页两次）=> 节流处理，防止多次无效触发
  // 自定义加载图标
    Toast.loading({
      message: '加载中...',
      forbidClick: true, // 禁止背景点击
      loadingType: 'spinner', // 配置loading图标
      duration: 0 // 不会自动消失（图标默认两秒后消失，不管是否加载完成，不合理，应该等请求发送完成后再关闭，配合单例模式使用）
    })
    // 在请求发送前，统一为需要授权的接口添加 token 和平台标识，避免每个接口都手动配置请求头，提升代码复用性和可维护性
    const token = store.getters.token
    if (token) {
      config.headers['Access-Token'] = token
      config.headers.platform = 'H5'
    // config是请求拦截器里的 “配置对象”，包含了当前请求的所有信息（如 URL、方法、请求头、数据等）
    }
    return config
  }, function (error) {
  // 对请求错误做些什么
    return Promise.reject(error)
  })

// 添加响应拦截器
instance.interceptors.response.use(function (response) {
  // 2xx 范围内的状态码都会触发该函数。
  // 对响应数据做点什么（默认axios会多包装一层data，需要响应拦截器中处理一下，避免层级太深）
  const res = response.data
  // 请求错误的情况
  // toast不存在请求错误时loading一直存在的结果，单例模式只允许一个toast存在，所以错误提示出来的时候，原先的加载toast
  if (res.status !== 200) {
    Toast(res.message)
    return Promise.reject(res.message)
  } else {
    // 请求正确情况，直接走业务核心逻辑，清除loading
    Toast.clear()
  }
  return res
}, function (error) {
  // 超出 2xx 范围的状态码都会触发该函数。
  // 对响应错误做点什么
  return Promise.reject(error)
})
export default instance
