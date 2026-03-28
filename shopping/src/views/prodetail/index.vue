<template>
  <div class="prodetail">
    <!-- 导航栏 -->
    <van-nav-bar
      fixed
      title="商品详情页"
      left-arrow
      @click-left="$router.go(-1)"
    />

    <!-- 商品轮播图 -->
    <van-swipe
      :autoplay="3000"
      @change="onChange"
      class="swipe-container"
    >
      <van-swipe-item v-for="(image, index) in images" :key="index">
        <img :src="image.external_url" alt="商品图片" class="swipe-img" />
      </van-swipe-item>
      <template #indicator>
        <div class="custom-indicator">
          {{ current + 1 }} / {{ images.length }}
        </div>
      </template>
    </van-swipe>

    <!-- 商品信息区域 -->
    <div class="info">
      <!-- 价格信息 -->
      <div class="price-container">
        <span class="now-price">{{ detail.goods_price_max }}</span>
        <span class="old-price">{{ detail.line_price_max }}</span>
        <span class="sell-count">已售{{ detail.goods_sales }}件</span>
      </div>

      <!-- 商品标题 -->
      <div class="product-title">
        {{ detail.goods_name }}
      </div>

      <!-- 服务保障 -->
      <div class="service">
        <van-icon name="check-circle" color="#fa2209" />
        <span class="service-text">七天无理由退货</span>
        <van-icon name="check-circle" color="#fa2209" class="service-icon" />
        <span class="service-text">48小时发货</span>
      </div>
    </div>

    <!-- 商品评价区域 -->
    <div class="comment-section">
      <div class="comment-header">
        <span class="comment-title">商品评价 ({{ commentTotal }}条)</span>
        <span class="view-more">查看更多</span>
      </div>

      <!-- 评价列表 -->
      <div class="comment-list">
        <div class="comment-item" v-for="item in commentList" :key="item.id">
          <div class="comment-user">
            <div class="avatar" v-if="item.avatar_url">
              <img :src="item.avatar_url" alt="用户头像">
            </div>
            <div class="avatar" v-else>
              <van-icon name="user-o" color="#ffcc00" class="user-avatar" />
            </div>
            <span class="user-name">{{ item.user.nick_name }}</span>
            <div class="star-rating">
              <van-icon name="star" color="#ffcc00" v-for="i in (item.score / 2)" :key="i" />
            </div>
          </div>
          <div class="comment-content">{{ item.content }}</div>
          <div class="comment-time">{{ item.create_time }}</div>
        </div>
      </div>
    </div>

    <!-- 商品描述（解析HTML内容） -->
    <span style="font-size: 13px; padding: 10px; display: block;">商品描述</span>
    <div class="desc" v-html="detail.content"></div>

    <!-- 底部操作栏 -->
    <div class="footer">
      <div class="footer-nav">
        <div class="nav-item" @click="$router.push('/')">
          <van-icon name="home-o" />
          <span>首页</span>
        </div>
        <div class="nav-item" @click="$router.push('/cart')">
          <span v-if="cartTotal > 0" class="num">{{ cartTotal }}</span>
          <van-icon name="cart-o" />
          <span>购物车</span>
        </div>
      </div>
      <div class="action-buttons">
        <button class="btn-add" @click="addToCart">加入购物车</button>
        <button class="btn-buy" @click="buyNow">立即购买</button>
      </div>

      <!-- 加入购物车/立即购买弹层 -->
      <van-action-sheet v-model="showPannel" :title="mode === 'cart' ? '加入购物车' : '立刻购买'">
        <div class="product">
          <div class="product-title">
            <div class="left">
              <img :src="detail.goods_image" alt="商品缩略图">
            </div>
            <div class="right">
              <div class="price">
                <span>¥</span>
                <span class="nowprice">{{ detail.goods_price_min }}</span>
              </div>
              <div class="count">
                <span>库存</span>
                <span>{{ detail.stock_total }}</span>
              </div>
            </div>
          </div>
          <div class="num-box">
            <span>数量</span>
            <CountBox v-model="count"></CountBox>
          </div>
          <!-- 有库存才显示提交按钮 -->
          <div class="showbtn" v-if="detail.stock_total">
            <div class="btn" v-if="mode === 'cart'" @click="addCart">加入购物车</div>
            <div class="btn now" v-else @click="goPay">立刻购买</div>
          </div>
          <div class="btn-none" v-else>该商品已抢完</div>
        </div>
      </van-action-sheet>
    </div>
  </div>
</template>

<script>
// 导入API接口和数量选择组件
import { getProDetail, getProComments } from '@/api/product'
import CountBox from '@/components/CountBox.vue'
import { addCart } from '@/api/cart'
import loginConfirm from '@/mixins/loginConfirm'
export default {
  name: 'ProDetail',
  mixins: [loginConfirm], // 注册
  components: {
    CountBox // 注册数量选择组件
  },
  data () {
    return {
      images: [], // 商品轮播图列表
      current: 0, // 当前轮播图索引
      detail: {}, // 商品详情数据
      commentList: [], // 评价列表数据
      commentTotal: 0, // 评价总数
      showPannel: false, // 控制弹层的显隐
      mode: 'cart', // 标记弹层状态（cart:加入购物车, buy:立即购买）
      count: 1, // 购买数量
      cartTotal: 0 // 购物车角标
    }
  },
  computed: {
    // 从路由参数中获取商品ID
    goodsId () {
      return this.$route.params.id
    }
  },
  created () {
    // 页面创建时加载商品详情和评价数据
    this.getDetail()
    this.getComment()
  },
  methods: {
    goPay () {
      // 未登录的处理：需要弹出一个确认框
      if (this.loginConfirm()) {
        return
      }
      this.$router.push({
        // 传参数
        path: '/pay',
        query: {
          mode: 'buyNow',
          goodsId: this.detail.goods_id,
          goodsSkuId: this.detail.skuList[0].goods_sku_id,
          goodsNum: this.count
        }
      })
    },
    // 轮播图切换时更新当前索引
    onChange (index) {
      this.current = index
    },
    // 获取商品详情数据
    async getDetail () {
      const { data: { detail } } = await getProDetail(this.goodsId)
      this.detail = detail
      this.images = detail.goods_images // 初始化轮播图数据
      // console.log(detail)
    },
    // 获取商品评价数据
    async getComment () {
      const { data: { list, total } } = await getProComments(this.goodsId)
      this.commentList = list
      this.commentTotal = total
    },
    // 打开加入购物车弹层
    addToCart () {
      this.showPannel = true
      this.mode = 'cart'
    },
    // 打开立即购买弹层
    buyNow () {
      this.showPannel = true
      this.mode = 'buy'
    },
    // 加入购物车处理逻辑
    async addCart () {
      if (this.loginConfirm()) {
        return
      }
      const { data } = await addCart(this.goodsId, this.count, this.detail.skuList[0].goods_sku_id)
      this.cartTotal = data.cartTotal
      this.$toast('加入购物车成功')
      this.showPannel = false
      console.log(this.cartTotal)
    }
  }
}
</script>

<style lang="less" scoped>
.prodetail {
  padding-top: 46px;
  background-color: #fff;
  min-height: 100vh;

  ::v-deep .van-nav-bar {
    background-color: #fff;

    ::v-deep .van-nav-bar__title {
      color: #333;
    }
  }

  .swipe-container {
    width: 100%;
    height: 300px;

    .swipe-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .custom-indicator {
    position: absolute;
    right: 10px;
    bottom: 10px;
    padding: 3px 8px;
    font-size: 12px;
    background-color: rgba(0, 0, 0, 0.5);
    color: #fff;
    border-radius: 12px;
  }

  .info {
    padding: 15px;
    border-bottom: 10px solid #f5f5f5;

    .price-container {
      display: flex;
      align-items: center;
      margin-bottom: 10px;

      .now-price {
        color: #fa2209;
        font-size: 22px;
        font-weight: bold;
      }

      .old-price {
        color: #959595;
        font-size: 14px;
        text-decoration: line-through;
        margin-left: 8px;
      }

      .sell-count {
        color: #959595;
        font-size: 14px;
        margin-left: auto;
      }
    }

    .product-title {
      font-size: 16px;
      color: #333;
      line-height: 1.5;
      margin-bottom: 15px;
    }

    .service {
      display: flex;
      align-items: center;
      font-size: 14px;

      .service-icon {
        margin-left: 15px;
      }

      .service-text {
        color: #333;
        margin-right: 5px;
      }
    }
  }

  .comment-section {
    padding: 15px;
    background-color: #fff;
    margin-bottom: 60px;

    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;

      .comment-title {
        font-size: 16px;
        color: #333;
        font-weight: 500;
      }

      .view-more {
        font-size: 14px;
        color: #959595;
      }
    }

    .comment-list {
      .comment-item {
        padding: 15px 0;
        border-bottom: 1px solid #f5f5f5;

        &:last-child {
          border-bottom: none;
        }
      }

      .comment-user {
        display: flex;
        align-items: center;
        margin-bottom: 8px;

        .avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          overflow: hidden;
          margin-right: 8px;

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }

        .user-avatar {
          font-size: 24px;
          margin-right: 8px;
        }

        .user-name {
          font-size: 14px;
          color: #333;
          margin-right: 10px;
        }

        .star-rating {
          display: flex;
          font-size: 16px;
        }
      }

      .comment-content {
        font-size: 14px;
        color: #333;
        margin-bottom: 8px;
        line-height: 1.5;
      }

      .comment-time {
        font-size: 12px;
        color: #999;
      }
    }
  }

  .desc {
    width: 100%;
    padding: 10px;
    box-sizing: border-box;

    ::v-deep img {
      display: block;
      width: 100% !important;
      margin-bottom: 10px;
    }
  }

  .footer {
    position: fixed;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 55px;
    background-color: #fff;
    border-top: 1px solid #eee;
    display: flex;
    align-items: center;
    padding: 0 10px;

    .footer-nav {
      display: flex;
      width: 120px;

      .nav-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        flex: 1;
        font-size: 12px;
        color: #333;

        ::v-deep .van-icon {
          font-size: 22px;
          margin-bottom: 2px;
        }
      }
    }

    .action-buttons {
      display: flex;
      flex: 1;
      justify-content: space-around;
      margin-left: 10px;
    }

    .btn-add, .btn-buy {
      height: 36px;
      line-height: 36px;
      width: 45%;
      border-radius: 18px;
      text-align: center;
      color: #fff;
      font-size: 14px;
      border: none;
      cursor: pointer;
    }

    .btn-add {
      background-color: #ffa900;
    }

    .btn-buy {
      background-color: #fe5630;
    }
  }
}

// 弹层样式
.product {
  .product-title {
    display: flex;
    .left {
      img {
        width: 90px;
        height: 90px;
        object-fit: cover;
      }
      margin: 10px;
    }
    .right {
      flex: 1;
      padding: 10px;
      .price {
        font-size: 14px;
        color: #fe560a;
        .nowprice {
          font-size: 24px;
          margin: 0 5px;
        }
      }
      .count {
        margin-top: 10px;
        color: #666;
      }
    }
  }

  .num-box {
    display: flex;
    justify-content: space-between;
    padding: 10px;
    align-items: center;
    border-top: 1px solid #eee;
    margin-top: 10px;
  }

  .btn, .btn-none {
    height: 40px;
    line-height: 40px;
    margin: 20px;
    border-radius: 20px;
    text-align: center;
    color: #fff;
    background-color: #ff9402;
  }

  .btn.now {
    background-color: #fe5630;
  }

  .btn-none {
    background-color: #cccccc;
  }
}
.footer .nav-item {
  position: relative;
  padding: 0 6px;
  .num {
    z-index: 999;
    position: absolute;
    top: -2px;
    right: 0;
    min-width: 16px;
    padding: 0 4px;
    color: #fff;
    text-align: center;
    background-color: #ee0a24;
    border-radius: 50%;
  }
}
</style>
