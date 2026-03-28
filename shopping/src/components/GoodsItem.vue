<template>
  <!-- 当id获取到时，再做渲染 -->
  <div v-if="item.goods_id" class="goods-item" @click="$router.push(`/prodetail/${item.goods_id}`)">
    <div class="left">
      <img :src="item.goods_image" alt="" />
    </div>
    <div class="right">
      <p class="tit text-ellipsis-2">
        {{ item.goods_name }}
      </p>
      <p class="count">已售{{ item.goods_sales }} 件</p>
      <p class="price">
        <span class="new">{{ item.goods_price_max}}</span>
        <span class="old">{{ item.goods_price_min }}</span>
      </p>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    item: {
      type: Object,
      default: () => {
        return {}
      }
      // require: true
    }
  }
}
</script>

<style lang="less" scoped>
.goods-item {
  width: 100%;
  height: 148px;
  margin-bottom: 6px;
  display: flex; // 使左右部分横向排列
}

.left {
  width: 120px; // 可根据实际需求调整左侧图片容器宽度
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover; // 保持图片比例，填充容器
  }
}

.right {
  flex: 1;
  font-size: 14px;
  line-height: 1.3;
  padding: 10px;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;

  .tit {
    font-weight: 500; // 可根据需要设置字体粗细
    color: #333; // 标题文字颜色
  }

  .count {
    color: #999;
    font-size: 12px;
  }

  .price {
    color: #999;
    font-size: 16px;

    .new {
      color: #f03c3c;
      margin-right: 10px;
    }

    .old {
      text-decoration: line-through;
      font-size: 12px;
    }
  }
}

// 文字两行溢出省略相关样式（假设 text-ellipsis-2 是自定义的两行溢出省略类）
.text-ellipsis-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
</style>
