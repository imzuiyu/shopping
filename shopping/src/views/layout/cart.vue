<template>
  <div class="cart">
    <van-nav-bar title="购物车" fixed />
    <div v-if="isLogin && cartList.length > 0 ">
        <!-- 购物车开头 -->
      <div class="cart-title">
        <span class="all">共<i>{{ cartTotal }}</i>件商品</span>
        <!-- 在删除状态时不展示 -->
        <span class="edit" @click="isEdit = !isEdit" v-show="isEdit === false">
          <van-icon name="edit" />
          编辑
        </span>
      </div>

      <!-- 购物车列表 -->
      <div class="cart-list">
        <div class="cart-item" v-for="item in cartList" :key="item.goods_id">
          <!-- 复选框只显示，不传值，改来改去都耗性能 -->
          <van-checkbox :value="item.ischecked" @click="toggleCheck(item.goods_id)"></van-checkbox>
          <div class="show">
            <img :src="item.goods.goods_image" alt="">
          </div>
          <div class="info">
            <span class="tit text-ellipsis-2">{{ item.goods.goods_name }}</span>
            <span class="bottom">
              <div class="price">¥ <span>{{ item.goods.goods_price_min }}</span></div>
              <!-- 既希望保留原本的形参，又需要调用函数传参 => 箭头包装一层，传递两种参数 -->
              <CountBox :value="item.goods_num" @input="(value) => changeCount(value, item.goods_id, item.goods_sku_id)"></CountBox>
            </span>
          </div>
        </div>
      </div>

      <div class="footer-fixed">
        <div  class="all-check">
          <!-- 动态绑定这个值 -->
          <!-- <van-checkbox icon-size="18" :value="isAllChecked" @click="toggleAllCheck(!isAllChecked)"></van-checkbox> -->
          <van-checkbox icon-size="18" :value="isAllChecked" @click="toggleAllCheck"></van-checkbox>
          全选
        </div>

        <div class="all-total">
          <div class="price">
            <span>合计：</span>
            <span>¥ <i class="totalPrice">{{ selPrice }}</i></span>
          </div>
          <div v-if="!isEdit" class="goPay" :class="{ disabled:selCount === 0 }" @click="goPay">结算({{ selCount }})</div>
          <!-- <div v-else class="delete" :class="{ disabled:selCount === 0 }" @click="handleDel">删除</div> -->
          <div v-else class="delete" @click="handleDel">{{ selCount > 0 ? '删除' : '完成' }}</div>

        </div>
      </div>
    </div>
    <div class="empty-cart" v-else-if="isLogin && cartList.length === 0 ">
      <img src="@/assets/empty.png" alt="">
      <div class="tips">
        您的购物车是空的, 快去逛逛吧
      </div>
      <div class="btn" @click="$router.push('/')">去逛逛</div>
    </div>
  </div>
</template>

<script>
import CountBox from '@/components/CountBox.vue'
import { mapState, mapGetters } from 'vuex'
import loginConfirm from '@/mixins/loginConfirm'
export default {
  name: 'CartPage',
  mixins: [loginConfirm],
  data () {
    return {
      isEdit: false
    }
  },
  components: {
    CountBox
  },
  created () {
    if (this.loginConfirm()) {
      return
    }
    this.$store.dispatch('cart/getCartAction')
    // console.log('我有加载了')
  },
  computed: {
    ...mapState('cart', ['cartList']),
    ...mapGetters('cart', ['cartTotal', 'selcartList', 'selCount', 'selPrice', 'isAllChecked']),
    // ...mapMutations('cart', ['toggleAllCheck'])
    isLogin () {
      return this.$store.getters.token
    }
  },
  methods: {
    toggleCheck (id) {
      this.$store.commit('cart/toggleCheck', id)
    },
    toggleAllCheck () {
      this.$store.commit('cart/toggleAllCheck', !this.isAllChecked)
    },
    changeCount (goodsNum, goodsId, goodsSkuId) {
      this.$store.dispatch('cart/changeCountAction', {
        goodsNum,
        goodsId,
        goodsSkuId
      })
      // console.log(goodsNum, goodsId, goodsSkuId)
    },
    handleDel () {
      if (this.selCount === 0) {
        this.isEdit = false
      } else {
        this.$store.dispatch('cart/delSelect')
      }
    },
    // 结算时跳转到结算详情页，需传递mode和cartId
    // 跳转传参
    goPay () {
      if (this.selCount > 0) {
        // 传送（对应的pay页面要接收） => 跳转时要干的事情，传一个对象过去
        this.$router.push({
          path: '/pay',
          query: {
            mode: 'cart',
            cartIds: this.selcartList.map(item => item.id).join(',')// cartIds就是选中商品的id,不是goods_id
          }
        })
      }
    }
  },
  watch: {
    // 监听isEdit的变化
    isEdit (value) {
      // 编辑（删除）状态下，不选
      if (value) {
        this.$store.commit('cart/toggleAllCheck', false)
      } else {
        this.$store.commit('cart/toggleAllCheck', true)
      }
    }
  }
}
</script>

<style lang="less" scoped>
.empty-cart {
  padding: 80px 30px;
  img {
    width: 140px;
    height: 92px;
    display: block;
    margin: 0 auto;
  }
  .tips {
    text-align: center;
    color: #666;
    margin: 30px;
  }
  .btn {
    width: 110px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    background-color: #fa2c20;
    border-radius: 16px;
    color: #fff;
    display: block;
    margin: 0 auto;
  }
}
// 主题 padding
.cart {
  padding-top: 46px;
  padding-bottom: 100px;
  background-color: #f5f5f5;
  min-height: 100vh;
  .cart-title {
    height: 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 10px;
    font-size: 14px;
    .all {
      i {
        font-style: normal;
        margin: 0 2px;
        color: #fa2209;
        font-size: 16px;
      }
    }
    .edit {
      .van-icon {
        font-size: 18px;
      }
    }
  }

  .cart-item {
    margin: 0 10px 10px 10px;
    padding: 10px;
    display: flex;
    justify-content: space-between;
    background-color: #ffffff;
    border-radius: 5px;

    .show img {
      width: 100px;
      height: 100px;
    }
    .info {
      width: 210px;
      padding: 10px 5px;
      font-size: 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .bottom {
        display: flex;
        justify-content: space-between;
        .price {
          display: flex;
          align-items: flex-end;
          color: #fa2209;
          font-size: 12px;
          span {
            font-size: 16px;
          }
        }
        .count-box {
          display: flex;
          width: 110px;
          .add,
          .minus {
            width: 30px;
            height: 30px;
            outline: none;
            border: none;
          }
          .inp {
            width: 40px;
            height: 30px;
            outline: none;
            border: none;
            background-color: #efefef;
            text-align: center;
            margin: 0 5px;
          }
        }
      }
    }
  }
}

.footer-fixed {
  position: fixed;
  left: 0;
  bottom: 50px;
  height: 50px;
  width: 100%;
  border-bottom: 1px solid #ccc;
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;

  .all-check {
    display: flex;
    align-items: center;
    .van-checkbox {
      margin-right: 5px;
    }
  }

  .all-total {
    display: flex;
    line-height: 36px;
    .price {
      font-size: 14px;
      margin-right: 10px;
      .totalPrice {
        color: #fa2209;
        font-size: 18px;
        font-style: normal;
      }
    }

    .goPay, .delete {
      min-width: 100px;
      height: 36px;
      line-height: 36px;
      text-align: center;
      background-color: #fa2f21;
      color: #fff;
      border-radius: 18px;
      &.disabled {
        background-color: #ff9779;
      }
    }
  }

}
</style>
