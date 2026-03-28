import request from '@/utils/request'

export const checkOrder = (mode, obj) => {
  // buyNow详情页购买 obj => goodsId,goodsNum,goodsSkuId
  // cart购物车购买 obj => cartIds
  return request.get('/checkout/order', {
    params: {
      mode, // cart buyNow
      delivery: 0,
      couponId: 0,
      isUsePoints: 0,
      ...obj
      // ...obj 是扩展运算符（Spread Operator）在对象中的应用，作用是将 obj 对象中的所有可枚举属性展开，合并到 params 对象中
    }
  })
}

export const submitOrder = (mode, obj) => {
  return request.post('/checkout/submit', {
    mode,
    delivery: 10,
    couponId: 0,
    isUsePoints: 0,
    payType: 10,
    // remark留言是必备项，但是也可以通过传参的形式获得
    ...obj
  })
}

// 订单列表
export const getMyOrderList = (dataType, page) => {
  return request.get('/order/list', {
    params: {
      dataType,
      page
    }
  })
}
