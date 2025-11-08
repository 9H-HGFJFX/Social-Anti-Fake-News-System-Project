import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import NewsDetailView from '../views/NewsDetailView.vue'
import NewsCommentsView from '../views/NewsCommentsView.vue'
import DashboardView from '../views/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: {
        title: '新闻列表 - 新闻真实性检测平台'
      }
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardView,
      meta: {
        title: '数据统计 - 新闻真实性检测平台'
      }
    },
    {
      path: '/news/:id',
      name: 'news-detail',
      component: NewsDetailView,
      meta: {
        title: '新闻详情 - 新闻真实性检测平台'
      }
    },
    {
      path: '/news/:id/comments',
      name: 'news-comments',
      component: NewsCommentsView,
      props: true,
      meta: {
        title: '评论投票 - 新闻真实性检测平台'
      }
    },
    // 捕获所有未匹配路由，重定向到首页
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

// 全局导航守卫，设置页面标题
router.beforeEach((to, _from, next) => {
  document.title = to.meta.title as string || '新闻真实性检测平台'
  next()
})

export default router