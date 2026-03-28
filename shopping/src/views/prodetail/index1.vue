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
        <img :src="image.external_url" alt="三星Galaxy S23商品图" class="swipe-img" />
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
        <span class="comment-title">商品评价 ({{commentTotal}}条)</span>
        <span class="view-more">查看更多</span>
      </div>

      <!-- 评价列表 -->
      <div class="comment-list">
        <!-- 评价项1 -->
        <div class="comment-item" v-for="item in commentList" :key="item">
          <div class="comment-user">
            <div class="avatar" v-if="item.avatar_url">
              <img :src="item.avatar_url" alt="">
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
          <div class="comment-time">{{item.create_time}}</div>
        </div>
      </div>
    </div>
    <!-- 将字符串形式的 HTML 内容，解析并渲染为真实的 DOM 元素 -->
     <span style="font-size: 13px;">商品描述</span>
    <div class="desc" v-html="detail.content"></div>

    <!-- 底部操作栏 -->
    <div class="footer">
      <div class="footer-nav">
        <div class="nav-item" @click="$router.push('/')">
          <van-icon name="home-o" />
          <span>首页</span>
        </div>
        <div class="nav-item" @click="$router.push('/cart')">
          <van-icon name="cart-o" />
          <span>购物车</span>
        </div>
      </div>
      <div class="action-buttons">
        <button class="btn-add" @click="addToCart">加入购物车</button>
        <button class="btn-buy" @click="buyNow">立即购买</button>
      </div>
      <!-- 加入购物车的弹层 -->
       <van-action-sheet v-model="showPannel" :title="mode === 'cart' ? '加入购物车' : '立刻购买'">
          <div class="product">
            <div class="product-title">
              <div class="left">
                <img :src="detail.goods_image" alt="">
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
              <div class="btn" v-if="true" @click="addCart">加入购物车</div>
              <div class="btn now" v-else>立刻购买</div>
            </div>
            <div class="btn-none" v-else>该商品已抢完</div>
          </div>
        </van-action-sheet>
    </div>
  </div>
</template>

<script>
import { getProDetail, getProComments } from '@/api/product'
import CountBox from '@/components/CountBox.vue'
export default {
  name: 'ProDetail',
  components: {
    CountBox
  },
  data () {
    return {
      images: [],
      current: 0,
      detail: {},
      commentList: [],
      commentTotal: 0,
      showPannel: false, // 控制弹层的显隐
      mode: 'cart', // 标记弹层状态
      count: 1
    }
  },
  computed: {
    goodsId () { // 以商品的id为凭证，渲染特定的信息
      return this.$route.params.id // 路由？？？
    }
  },
  created () {
    this.getdetail()
    this.getComment()
  },
  methods: {
    onChange (index) {
      this.current = index
    },
    async getdetail () {
      const { data: { detail } } = await getProDetail(this.goodsId)
      this.detail = detail
      this.images = detail.goods_images
      // console.log(detail)
    },
    async getComment () {
      const { data: { list, total } } = await getProComments(this.goodsId)
      this.commentList = list
      this.commentTotal = total
      console.log(list, total)
    },
    addToCart () {
      this.showPannel = true
      this.mode = 'cart'
    },
    buyNow () {
      // 立即购买逻辑
      this.showPannel = true
      this.mode = 'buy'
    },
    // 加入购物车分两种情况
    // 1.已登录（有token）加入操作
    // 2.未登录 => 跳转到登录页面进行登录
    addCart () {
      // if (!this.$store.getters.token) {
      //   console.log('成功加入')
      // } else {
      //   console.log('请登录')
      // }
      console.log(this.$store.getters.token)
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
.product {
  .product-title {
    display: flex;
    .left {
      img {
        width: 90px;
        height: 90px;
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
    }
  }

  .num-box {
    display: flex;
    justify-content: space-between;
    padding: 10px;
    align-items: center;
  }

  .btn, .btn-none {
    height: 40px;
    line-height: 40px;
    margin: 20px;
    border-radius: 20px;
    text-align: center;
    color: rgb(255, 255, 255);
    background-color: rgb(255, 148, 2);
  }

  .btn.now {
    background-color: #fe5630;
  }

  .btn-none {
    background-color: #cccccc;
  }
}
</style>
