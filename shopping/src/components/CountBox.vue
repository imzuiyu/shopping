<template>
  <div class="count-box">
    <button class="minus" @click="handleSub">-</button>
    <!-- v-model => :value + @input -->
     <!-- change事件 => 在用户回车或失焦时触发 -->
    <input type="text" class="inp" :value="value" @change="handleChange">
    <button class="add" @click="handleAdd">+</button>
  </div>
</template>

<script>
export default {
  props: {
    value: {
      type: Number,
      default: 1
    }
  },
  methods: {
    handleSub () {
      if (this.value <= 1) {
        return
      }
      // 提交给父组件
      this.$emit('input', this.value - 1)
    },
    handleAdd () {
      this.$emit('input', this.value + 1)
    },
    handleChange (e) {
      // 转数字处理的两种情况 => 1.数字 2.NaN
      const num = +e.target.value
      // 输入了不合法的文本: NaN、负数、小数，回退成原来的value值
      if (isNaN(num) || num < 1 || num % 1 !== 0) {
        e.target.value = this.value
        return
      }
      this.$emit('input', num)
      console.log(num)
    }
  }
}
</script>

<style lang="less" scoped>
.count-box{
  display: flex;
  width: 110px;
  .add,.minus{
    width: 30px;
    height: 30px;
    outline: none;
    border: none;
    background-color: #efefef;
  }
  .inp{
    width: 40px;
    height: 30px;
    outline: none;
    border: none;
    margin: 0 5px;
    background-color: #efefef;
    text-align: center;
  }
}
</style>
