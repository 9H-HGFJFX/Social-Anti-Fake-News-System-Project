<template>
  <div class="container mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold mb-8 text-center">数据分析仪表盘</h1>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div class="text-gray-500 dark:text-gray-400 text-sm mb-2">总新闻数量</div>
        <div class="text-3xl font-bold">{{ totalNewsCount }}</div>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div class="text-gray-500 dark:text-gray-400 text-sm mb-2">已识别虚假新闻</div>
        <div class="text-3xl font-bold text-red-600 dark:text-red-400">{{ fakeNewsCount }}</div>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div class="text-gray-500 dark:text-gray-400 text-sm mb-2">用户参与度</div>
        <div class="text-3xl font-bold text-blue-600 dark:text-blue-400">{{ totalInteractions }}次</div>
      </div>
    </div>
    
    <!-- 新闻真实性分布 -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8">
      <h2 class="text-xl font-bold mb-4">新闻真实性分布</h2>
      <div class="h-64">
        <canvas ref="realityChart"></canvas>
      </div>
    </div>
    
    <!-- 问题新闻列表 -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 class="text-xl font-bold mb-4">高风险新闻列表</h2>
      <div v-if="riskyNews.length > 0" class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th class="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">标题</th>
              <th class="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">虚假投票率</th>
              <th class="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">发布时间</th>
              <th class="px-6 py-3 bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-for="news in riskyNews" :key="news.id">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{{ news.title }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    class="bg-red-600 h-2 rounded-full" 
                    :style="{ width: news.fakePercentage + '%' }"
                  ></div>
                </div>
                <div class="text-sm text-red-600 dark:text-red-400 mt-1">{{ news.fakePercentage }}%</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ formatDate(news.publishDate) }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <router-link :to="'/news/' + news.id" class="text-blue-600 dark:text-blue-400 hover:underline mr-3">查看</router-link>
                <button @click="markAsConfirmedFake(news.id)" class="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300">确认虚假</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="text-center py-8 text-gray-500 dark:text-gray-400">
        目前没有高风险新闻
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useNewsStore } from '../stores/news'
import type { NewsItem } from '../types/news'
import { Chart, registerables } from 'chart.js'

// 注册Chart.js组件
Chart.register(...registerables)

const newsStore = useNewsStore()
const realityChart = ref<HTMLCanvasElement>()
let chartInstance: Chart | null = null

// 计算统计数据
const totalNewsCount = computed(() => newsStore.getTotalNewsCount())
const fakeNewsCount = computed(() => newsStore.getFakeNewsCount())
const totalInteractions = computed(() => newsStore.getTotalInteractions())

// 高风险新闻列表（虚假投票率超过50%的新闻）
const riskyNews = computed(() => {
  return newsStore.getRiskyNews()
})

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const markAsConfirmedFake = (newsId: string) => {
  newsStore.markAsConfirmedFake(newsId)
}

const initChart = () => {
  if (!realityChart.value) return
  
  const ctx = realityChart.value.getContext('2d')
  if (!ctx) return
  
  const realityData = newsStore.getRealityDistribution()
  
  chartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['真实', '虚假', '不确定'],
      datasets: [{
        data: [realityData.real, realityData.fake, realityData.doubt],
        backgroundColor: [
          '#10b981', // 绿色
          '#ef4444', // 红色
          '#f59e0b'  // 黄色
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  })
}

onMounted(() => {
  initChart()
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>

<style scoped>
/* 组件特定样式可以在这里添加 */
</style>