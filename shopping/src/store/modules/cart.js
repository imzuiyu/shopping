// 记得要挂载
import { getCartList, changeCount, delSelect } from '@/api/cart'
import { Toast } from 'vant'
export default {
  namespaced: true,
  state () {
    return {
      cartList: []
    }
  },
  mutations: {
    setCartList (state, newList) {
      state.cartList = newList
    },
    toggleCheck (state, goodsId) {
      // 找到这个被点击的项,用goodsId判断
      const good = state.cartList.find(item => item.goods_id === goodsId)
      good.ischecked = !good.ischecked
    },
    toggleAllCheck (state, flag) {
      // getters 是基于 state 计算的派生属性，不能直接赋值
      // getters.isAllChecked = !getters.isAllChecked
      // 将所有项的ischecked全都赋flag值
      state.cartList.forEach(item => {
        item.ischecked = flag
      })
    },
    changeCount (state, obj) {
      const good = state.cartList.find(item => item.goods_id === obj.goodsId)
      good.goods_num = obj.goodsNum
    }
  },
  actions: {
    // 获得最新的购物车数据
    async getCartAction (context) {
      const { data } = await getCartList()
      // 给用户默认全部勾选
      data.list.forEach(item => {
        item.ischecked = true
      })
      context.commit('setCartList', data.list)// action里面是用context来commit
      console.log(data)
    },
    async changeCountAction (context, obj) {
      // 把数据解构出来要拿到这些数据去请求
      const { goodsNum, goodsId, goodsSkuId } = obj
      // 更新前端的数据
      context.commit('changeCount', { goodsId, goodsNum })
      await changeCount(goodsId, goodsNum, goodsSkuId)// 更新后台的数据
      // console.log(res)
    },
    async delSelect (context) {
      // 找到被选中的cartid删除
      const selCartList = context.getters.selcartList
      const cartIds = selCartList.map(item => item.id)
      await delSelect(cartIds)
      Toast('删除成功')
      // 重新拉取最新的购物车数据
      context.dispatch('getCartAction')
      // console.log(cartIds)
    }
  },
  getters: {
    // 商品总数
    cartTotal (state) {
      return state.cartList.reduce((sum, item) => sum + item.goods_num, 0)
    },
    // 选中的商品
    selcartList (state) {
      return state.cartList.filter(item => item.ischecked)
    },
    // 选中的商品的数量，可以以getters作为参数
    selCount (state, getters) {
      return getters.selcartList.reduce((sum, item) => sum + item.goods_num, 0)
    },
    // 选中商品的总价
    selPrice (state, getters) {
      return getters.selcartList.reduce((sum, item) => {
        return sum + item.goods_num * item.goods.goods_price_min
      }, 0).toFixed(2)
    },
    // 全选/反选 => 本地行为
    isAllChecked (state) {
      // 找到ischecked为true的每一项，若每一项都是true，isAllChecked返回true
      return state.cartList.every(item => item.ischecked)
    }
  }
}
