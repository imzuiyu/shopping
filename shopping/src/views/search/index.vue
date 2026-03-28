<template>
  <div class="search">
    <van-nav-bar title="商品搜索" left-arrow @click-left="$router.go(-1)" />
    <van-search show-action placeholder="请输入搜索关键词" v-model="keyword" clearable>
      <template #action>
        <div @click="goSearch(keyword)">搜索</div>
      </template>
    </van-search>

    <!-- 搜索历史 -->
    <div class="search-history" v-show="history.length > 0">
      <div class="title">
        <span>最近搜索</span>
        <van-icon name="delete-o" size="16" @click="clearHistory" />
      </div>
      <div class="list">
        <div v-for="item in history" :key="item" class="list-item" @click="goSearch(item)">{{ item }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { getHistory, setHistory } from '@/utils/storage'
export default {
  name: 'SearchIndex',
  data () {
    return {
      history: '',
      keyword: ''
    }
  },
  created () {
    this.history = getHistory()
  },
  methods: {
    // 搜索功能：点击搜索，若关键词在历史记录中，先移除，在置前
    // 若关键词不在历史记录中，直接置前即可
    goSearch (key) {
      // 判断关键词是否在历史记录中 => 下标
      console.log(key)
      // 判断key在history的那个位置，如果不在，index返回-1
      const index = this.history.indexOf(key)
      console.log(index)
      if (index !== -1) {
        // filter()删除
        this.history = this.history.filter((item, idx) => idx !== index) // 1.用下标删除
        // this.history = this.history.filter(item => item !== key) // 2.根据名字删除

        // splice()删除 => 从index开始，删除一个
        // this.history.splice(index, 1)
      } else {
        this.keyword = '' // key已经传过来了，不用担心keyword
      }
      this.history.unshift(key)
      // 每次修改或清空都要更新一次历史列表
      setHistory(this.history)
      // 跳转到搜索列表页
      this.$router.push(`/searchlist?search=${key}`) // 路由跳转传参
    },
    // 清空历史
    clearHistory () {
      this.history = []
      setHistory([])
    }
  }
}
</script>

<style lang="less" scoped>
.search {
  .searchBtn {
    background-color: #fa2209;
    color: #fff;
  }

  ::v-deep .van-search__action {
    background-color: #c21401;
    color: #fff;
    padding: 0 20px;
    border-radius: 0 5px 5px 0;
    margin-right: 10px;
  }

  ::v-deep .van-icon-arrow-left {
    color: #333;
  }
}

.title {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 15px;
}

.list {
  display: flex;
  flex-wrap: wrap;
  padding: 0 10px;
  gap: 5%;
}

.list-item {
  width: 30%;
  text-align: center;
  padding: 7px;
  line-height: 15px;
  border-radius: 50px;
  background: #fff;
  font-size: 13px;
  border: 1px solid #efefef;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin-bottom: 10px;
}
</style>
