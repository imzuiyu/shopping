<template>
  <div class="search">
    <van-nav-bar fixed title="商品列表" left-arrow @click-left="$router.go(-1)" />

    <van-search
      readonly
      shape="round"
      background="#ffffff"
      :value="querySearch || '搜索商品'"
      show-action
      @click="$router.push('/search')"
    >
      <template #action>
        <van-icon class="tool" name="apps-o" />
      </template>
    </van-search>

    <!-- 排序选项按钮 -->
    <div class="sort-btns">
      <div class="sort-item" v-for="item in sortItem" :key="item" @click="changeSort(item)">{{ item }}</div>
    </div>

    <div class="goods-list">
      <GoodsItem v-for="item in proList" :key="item.goods_id" :item="item"></GoodsItem>
    </div>
  </div>
</template>

<script>
import GoodsItem from '@/components/GoodsItem.vue'
import { getProList } from '@/api/product'
export default {
  name: 'SearchIndex',
  components: {
    GoodsItem
  },
  computed: {
    querySearch () {
      return this.$route.query.search
    }
  },
  data () {
    return {
      page: 1,
      proList: [],
      sortPrice: 0,
      sortType: 'all',
      sortItem: ['综合', '销量', '价格'],
      currentsortType: 'all'
    }
  },
  async created () {
    // 需要传参数
    const { data: { list } } = await getProList({
      sortType: this.sortType,
      sortPrice: this.sortPrice,
      goodsName: this.querySearch,
      page: this.page
    })
    this.proList = list.data
  }
  // methods: {
  //   changeSort (item) {
  //     if (item === '销量') {
  //       this.sortType = 'sales'
  //       this.currentSortType = 'sales'
  //     }
  //     if (item === '价格') {
  //       this.sortType = 'price'
  //       this.sortPrice = this.sortPrice === 1 ? 0 : 1
  //       this.currentSortType = 'price'
  //     }
  //     if (item === '综合') {
  //       this.sortType = 'all'
  //       this.sortPrice = 0
  //       this.currentSortType = 'all'
  //     }
  //     this.getProList()
  //   }
  // }
}
</script>

<style lang="less" scoped>
.search {
  padding-top: 46px;

  ::v-deep .van-icon-arrow-left {
    color: #333;
  }

  .tool {
    font-size: 24px;
    height: 40px;
    line-height: 40px;
  }

  .sort-btns {
    display: flex;
    height: 36px;
    line-height: 36px;

    .sort-item {
      text-align: center;
      flex: 1;
      font-size: 16px;
    }
  }
}
</style>
