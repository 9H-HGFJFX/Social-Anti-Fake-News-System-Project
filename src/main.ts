import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

// 启动Mock Service Worker
import worker from './mocks/browser'

// 在开发环境中启动MSW
if (import.meta.env.DEV) {
  worker.start({
    // 忽略未处理的请求，避免开发环境中的警告
    onUnhandledRequest: 'bypass',
    // 确保Service Worker正确安装
    serviceWorker: {
      // 移除不支持的scope属性
      // scope属性不被MSW的serviceWorker配置接受
    }
  }).then(() => {
    console.log('Mock Service Worker 已启动')
  }).catch(error => {
    console.error('Mock Service Worker 启动失败:', error)
  })
}

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

app.mount('#app')