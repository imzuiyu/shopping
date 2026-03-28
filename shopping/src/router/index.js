import Vue from 'vue'
import VueRouter from 'vue-router'
// 导入根目录下名称为index的文件，不需要再深入的写，如：@/views/layout/index
import Layout from '@/views/layout'
import Login from '@/views/login'
import Search from '@/views/search'
import SearchList from '@/views/search/list'
import ProDetail from '@/views/prodetail'
import Pay from '@/views/pay'
import MyOrder from '@/views/myorder'
import home from '@/views/layout/home.vue'
import cart from '@/views/layout/cart.vue'
import category from '@/views/layout/category.vue'
import user from '@/views/layout/user.vue'
// 导入仓库
import store from '@/store'
Vue.use(VueRouter)

// 数组包对象，对象由path和component构成
const routes = [
  { path: '/login', component: Login },
  {
    path: '/',
    component: Layout,
    redirect: '/home',
    children: [
      { path: '/home', component: home },
      { path: '/user', component: user },
      { path: '/category', component: category },
      { path: '/cart', component: cart }
    ]
  },
  { path: '/search', component: Search },
  { path: '/searchlist', component: SearchList },
  // 动态路由传参，确认将来是哪个商品，路由参数中携带 id
  { path: '/prodetail/:id', component: ProDetail },
  { path: '/pay', component: Pay },
  { path: '/myorder', component: MyOrder }
]

const router = new VueRouter({
  routes
})

// 权限页面数组
const authUrls = ['/pay', 'myorder']

// 所有的路由在真正被访问到之前（解析渲染对应组件页面前），都会先经过全局前置守卫
// 只有全局前置守卫放行了，才会到达对应的页面

// 全局前置导航守卫
// to：到哪里去，到哪去的完整路由信息对象（路径，参数）
// from：从哪里来，从哪来的完整路由信息对象（路径，参数）
// next()：是否放行
// （1）next() 直接放行，放行到to要去的路径
// （2）next(路径) 进行拦截，拦截到next里面配置的路径
router.beforeEach((to, from, next) => {
  // console.log(to, from, next)
  // 如果要去的页面不包含在authUrls中的话（即非权限页面 => 可通行）
  if (!authUrls.includes(to.path)) {
    // 非权限页面，直接放行
    next()
    return
  }
  // 权限页面，先判断token
  // token
  // router.beforeEach 是一个每次路由跳转都会执行的函数，需要在每次执行时都获取最新的 token 状态。而外部定义的 token 是 “静态” 的，无法反映后续的状态变化，导致登录后依然判断为 “无 token”。
  const token = store.getters.token
  console.log(token)
  if (token) {
    next() // 放行
  } else {
    next('/login') // 跳转登录界面
  }
})

export default router
