// 此处编写的就是 Vue组件实例的 配置项，通过一定语法，可以直接混入到组件内
// data methods computed 生命周期函数 ...

// 注意点：
// 1. 如果此处 和 组件内，提供了同名的 data 或 methods，则组件内优先级更高
// 2. 如果编写了生命周期函数，则mixins中的生命周期函数 和 页面的生命周期函数，会用数组管理，统一执行
// 选项合并：当混入的选项与组件自身的选项同名时，会遵循特定的合并规则：
// data、methods、computed 等选项，组件自身的优先级更高（同名时会覆盖混入中的内容）；
// 生命周期钩子（如created、mounted等），会合并成一个数组，先执行混入中的钩子，再执行组件自身的钩子。
export default {
  methods: {
    loginConfirm () {
      if (!this.$store.getters.token) {
        this.$dialog.confirm({
          title: '温馨提示',
          message: '需要先登录才能继续操作哦',
          confirmButtonText: '去登陆',
          cancelButtonText: '再逛逛'
        })
          .then(() => {
            // 如果希望，跳转到登录 => 登录后能回跳回来，需要在跳转去携带参数 (当前的路径地址)
            // this.$route.fullPath (会包含查询参数)
            this.$router.replace({
              path: '/login',
              query: {
                backUrl: this.$route.fullPath
              }
            })
          })
          .catch(() => {})
        return true
      }
      return false
    }
  }
}
