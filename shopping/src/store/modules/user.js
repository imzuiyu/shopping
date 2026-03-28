import { getInfo, setInfo } from '@/utils/storage'
// token权证信息
// 要挂载到vuex上 => index.js
export default {
  namespaced: true,
  state () {
    return {
      // userInfo: {
      //   token: '',
      //   userId: ''
      // }
      // 一开始的信息改为从本地获取
      userInfo: getInfo()
    }
  },
  mutations: {
    setUserInfo (state, obj) {
      state.userInfo = obj
      setInfo(obj) // 本地也要同步更新
    },
    printUserInfo (state) {
      console.log(state.userInfo)
    }
  },
  actions: {
    logout (context) {
      // 个人信息重置
      // 调用自己模块的方法，直接写函数名即可
      context.commit('setUserInfo', {})
      // 购物车信息重置（跨模块调用mutations）=> 切换为全局 cart/setCartList
      context.commit('cart/setCartList', [], { root: true })
    }
  }
}
