<template>
  <div>
    <van-nav-bar
      title="用户登录"
      left-arrow
      @click-left="$router.go(-1)"
    />
    <div class="container">
      <div class="title">
        <h3>手机号登录</h3>
        <p>未注册的手机号登录后将自动注册</p>
      </div>

      <div class="form">
        <div class="form-item">
          <input v-model="phone" class="inp" maxlength="11" placeholder="请输入手机号码" type="tel">
        </div>
        <div class="form-item">
          <input v-model="code" class="inp" maxlength="5" placeholder="请输入图形验证码" type="text">
          <!-- 当图片地址有的时候才刷新出来 -->
          <img v-if="picUrl" :src="picUrl" @click="getPicCode">
        </div>
        <div class="form-item">
          <input v-model="msgCode" class="inp" placeholder="请输入短信验证码" type="text">
          <button @click="getCode">{{ totalSecond === second ? '获取验证码' : second + '秒后重新获取' }}</button>
        </div>
        <div class="login-btn" @click="login">登录</div>
      </div>
    </div>
  </div>
</template>

<script>
// import request from '@/utils/request'
// 与async getPicCode ()不冲突
import { getPicCode, getMsgCode, codeLogin } from '@/api/login'
export default {
  name: 'LoginIndex',
  data () {
    return {
      picCode: '', // 用户将来输入的图形验证码
      picKey: '', // 将来请求传递的图形验证码唯一标识
      picUrl: '', // 存储请求渲染的图片地址
      totalSecond: 5, // 总秒数
      second: 5, // 倒计时显示秒数
      timer: null, // 定时器
      phone: '',
      code: '',
      msgCode: ''// 短信验证码
    }
  },
  async created () {
    this.getPicCode()
    // 重新刷新时token权证信息清零，如何实现本地化保存 => 持久化处理
    this.$store.commit('user/printUserInfo')
  },
  // 离开时要销毁吗？刷新时有bug怎么处理
  destroyed () {
    clearInterval(this.timer)
  },
  methods: {
    // 获取图形验证码
    async getPicCode () {
      // 解构获取的数据
      const { data: { base64, key } } = await getPicCode()
      this.picUrl = base64 // 存储地址
      this.picKey = key // 存储唯一标识（案例中没有用到）
      // 引入 Toast 组件后，会自动在 Vue 的 prototype 上挂载 $toast 方法，便于在组件内调用
      // this.$toast('请输入正确的验证码')
      // this.$toast.success('调用成功')
    },
    // 验证=>是否要发送
    ValidFn () {
      if (!/^1[2-9]\d{9}$/.test(this.phone)) {
        this.$toast('请输入正确的手机号')
        return false
      }
      if (!/^\w{4}$/.test(this.code)) {
        this.$toast('请输入正确的图形验证码')
        return false
      }
      return true // 通过验证
    },
    // 倒计时获取验证码
    async getCode () {
      // 2.验证通过后发送
      // 没有实际校验到picCode，只校验了四个字符
      // const res = await getMsgCode(this.picCode, this.picKey, this.phone)
      // console.log(res)

      // !this.timer 防止「倒计时过程中重复点击」加速 / 叠加倒计时
      // this.second === this.totalSecond 防止「倒计时未结束时重复发送验证码」 => 刷新的时候，timer变成了null，但是second的值处于中间，点击发送依旧会触发，会重复请求
      if (this.ValidFn()) {
        if (!this.timer && this.second === this.totalSecond) { // 加上这条，避免多次点击加快倒计时的速度
          // ？？？如果错过了，重新点击就无法查收，，
          await getMsgCode(this.picCode, this.picKey, this.phone)
          this.$toast('短信发送成功，请查收')

          this.timer = setInterval(() => {
            this.second--
            console.log('正在倒计时')

            if (this.second < 1) {
              clearInterval(this.timer)
              this.timer = null
              this.second = this.totalSecond // 这时，“获取验证码”又回来了
            }
          }, 1000)
        }
      }
    },
    // 登录请求
    async login () {
      if (!this.ValidFn()) {
        return
      }
      if (!/^\d{6}$/.test(this.msgCode)) {
        return
      }
      const res = await codeLogin(this.phone, this.msgCode)
      // 将用户数据传回去，存起来
      this.$store.commit('user/setUserInfo', res.data)
      console.log(res)
      // Vuex 的命名空间用于隔离不同模块的状态和方法
      // 当模块没有开启命名空间时，模块内的 mutations、actions 会被「平级合并」到全局命名空间中
      // 此时调用时从全局调用即可，即：this.$store.commit('printUserInfo')
      // 如果写成this.$store.commit('user/printUserInfo')，会从user找printUserInfo方法，是找不到的，就会报错
      this.$store.commit('user/printUserInfo')// 查看用户信息是否已存储，记得开命名空间
      this.$toast.success('登录成功')
      // 登录跳转有两种情况
      // 1.跳转到首页
      // 2.回跳到原来登录前的页面
      const url = this.$route.query.backUrl || '/' // 根据是否有前一页的路径做判断
      this.$router.replace(url) // 不采用push而是replace，相当于将原来页面替换为新页面
      // 在登录中使用replace => 防止登录后页面又返回到登录页
      // 在两次replace的使用下，上一页一直是商品列表页
    }
  }
}
</script>

<style>
.login {
  background-color: #fff;
  min-height: 100vh;
}
.container {
  padding: 0 16px;
}
.title {
  padding: 30px 0;
}
.title h3 {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 8px;
}
.title p {
  font-size: 12px;
  color: #999;
}
.form {
  margin-top: 20px;
}
.form-item {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}
.inp {
  flex: 1;
  border: none;
  outline: none;
  font-size: 14px;
  height: 30px;
}
.form-item img {
  width: 80px;
  height: 30px;
  margin-left: 10px;
}
.form-item button {
  border: none;
  background-color: #fff;
  color: #ff8000;
  font-size: 14px;
  margin-left: 10px;
}
.login-btn {
  background-color: #ff8000;
  color: #fff;
  text-align: center;
  padding: 12px 0;
  border-radius: 25px;
  font-size: 16px;
  margin-top: 30px;
}
</style>
