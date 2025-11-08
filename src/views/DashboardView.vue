<template>
  <div class="container mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold mb-6">数据统计分析</h1>
    
    <!-- 统计卡片 -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
        <h3 class="text-lg font-semibold text-gray-600 mb-2">新闻总数</h3>
        <p class="text-4xl font-bold text-gray-800">{{ statistics.totalNews }}</p>
        <p class="text-sm text-green-500 mt-2">
          <span class="font-medium">+{{ statistics.dailyIncrease }}%</span> 今日新增
        </p>
      </div>
      
      <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
        <h3 class="text-lg font-semibold text-gray-600 mb-2">真实新闻</h3>
        <p class="text-4xl font-bold text-gray-800">{{ statistics.realNewsCount }}</p>
        <p class="text-sm text-gray-500 mt-2">
          {{ statistics.realPercentage.toFixed(1) }}% 的总新闻
        </p>
      </div>
      
      <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-red-500">
        <h3 class="text-lg font-semibold text-gray-600 mb-2">虚假新闻</h3>
        <p class="text-4xl font-bold text-gray-800">{{ statistics.fakeNewsCount }}</p>
        <p class="text-sm text-gray-500 mt-2">
          {{ statistics.fakePercentage.toFixed(1) }}% 的总新闻
        </p>
      </div>
      
      <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
        <h3 class="text-lg font-semibold text-gray-600 mb-2">待判定</h3>
        <p class="text-4xl font-bold text-gray-800">{{ statistics.pendingNewsCount }}</p>
        <p class="text-sm text-yellow-500 mt-2">
          需要更多用户投票
        </p>
      </div>
    </div>
    
    <!-- 总体统计图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
      <!-- 真实性比例饼图 -->
      <div class="bg-white p-6 rounded-lg shadow-lg lg:col-span-1">
        <h3 class="text-xl font-semibold mb-4">新闻真实性比例</h3>
        <div class="h-64">
          <canvas ref="pieChart"></canvas>
        </div>
      </div>
      
      <!-- 国家分布柱状图 -->
      <div class="bg-white p-6 rounded-lg shadow-lg lg:col-span-2">
        <h3 class="text-xl font-semibold mb-4">国家新闻分布</h3>
        <div class="h-64">
          <canvas ref="barChart"></canvas>
        </div>
      </div>
    </div>
    
    <!-- 详细统计数据 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <!-- 国家真实性详情 -->
      <div class="bg-white p-6 rounded-lg shadow-lg">
        <h3 class="text-xl font-semibold mb-4">各国家新闻真实性分析</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">国家</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">真实</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">虚假</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">真实率</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="(data, country) in statistics.countryStats" :key="country">
                <td class="px-4 py-3 whitespace-nowrap font-medium">{{ country }}</td>
                <td class="px-4 py-3 whitespace-nowrap text-green-600">{{ data.real }}</td>
                <td class="px-4 py-3 whitespace-nowrap text-red-600">{{ data.fake }}</td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-20 bg-gray-200 rounded-full h-2.5 mr-2">
                      <div 
                        class="h-2.5 rounded-full" 
                        :class="{ 'bg-green-500': data.realPercentage > 50, 'bg-red-500': data.realPercentage <= 50 }"
                        :style="{ width: `${data.realPercentage}%` }"
                      ></div>
                    </div>
                    <span class="text-sm font-medium">{{ data.realPercentage.toFixed(0) }}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- 趋势分析 -->
      <div class="bg-white p-6 rounded-lg shadow-lg">
        <h3 class="text-xl font-semibold mb-4">最近一周假新闻趋势</h3>
        <div class="h-64">
          <canvas ref="lineChart"></canvas>
        </div>
      </div>
    </div>
    
    <!-- 操作提示 -->
    <div class="mt-8 bg-blue-50 p-6 rounded-lg border border-blue-200">
      <h3 class="text-lg font-semibold mb-2 flex items-center">
        <span class="mr-2">💡</span>
        数据洞察
      </h3>
      <p class="text-gray-700">
        根据统计，当前系统中有 <span class="font-bold text-red-600">{{ statistics.fakePercentage.toFixed(1) }}%</span> 的新闻被判定为虚假。
        <strong>{{ statistics.highestFakeCountry }}</strong> 地区的虚假新闻占比最高，需要特别关注。
        建议用户在浏览该地区新闻时保持警惕，仔细辨别信息真实性。
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import Chart from 'chart.js/auto'

// 统计数据
const statistics = ref({
  totalNews: 0,
  realNewsCount: 0,
  fakeNewsCount: 0,
  pendingNewsCount: 0,
  realPercentage: 0,
  fakePercentage: 0,
  dailyIncrease: 0,
  countryStats: {} as Record<string, { real: number; fake: number; realPercentage: number }>,
  highestFakeCountry: ''
})

// Chart.js 实例引用
const pieChart = ref<HTMLCanvasElement>()
const barChart = ref<HTMLCanvasElement>()
const lineChart = ref<HTMLCanvasElement>()

let pieChartInstance: Chart | null = null
let barChartInstance: Chart | null = null
let lineChartInstance: Chart | null = null

// 生成模拟统计数据
const generateMockStatistics = () => {
  // 模拟各国数据
  const countryData = {
    '中国': { real: 15, fake: 10, pending: 5 },
    '美国': { real: 12, fake: 18, pending: 6 },
    '日本': { real: 18, fake: 7, pending: 4 },
    '英国': { real: 10, fake: 12, pending: 8 },
    '法国': { real: 14, fake: 9, pending: 6 },
    '德国': { real: 16, fake: 8, pending: 5 },
    '印度': { real: 9, fake: 15, pending: 7 },
    '俄罗斯': { real: 11, fake: 14, pending: 6 },
    '韩国': { real: 13, fake: 10, pending: 5 },
    '澳大利亚': { real: 15, fake: 8, pending: 4 }
  }
  
  // 计算总体统计
  let totalReal = 0
  let totalFake = 0
  let totalPending = 0
  const countryStats: Record<string, { real: number; fake: number; realPercentage: number }> = {}
  let highestFakeCountry = ''
  let highestFakeRate = 0
  
  Object.entries(countryData).forEach(([country, data]) => {
    totalReal += data.real
    totalFake += data.fake
    totalPending += data.pending
    
    const total = data.real + data.fake
    const realPercentage = total > 0 ? (data.real / total) * 100 : 0
    const fakeRate = total > 0 ? (data.fake / total) * 100 : 0
    
    countryStats[country] = {
      real: data.real,
      fake: data.fake,
      realPercentage
    }
    
    if (fakeRate > highestFakeRate) {
      highestFakeRate = fakeRate
      highestFakeCountry = country
    }
  })
  
  const totalNews = totalReal + totalFake + totalPending
  
  statistics.value = {
    totalNews,
    realNewsCount: totalReal,
    fakeNewsCount: totalFake,
    pendingNewsCount: totalPending,
    realPercentage: totalNews > 0 ? (totalReal / totalNews) * 100 : 0,
    fakePercentage: totalNews > 0 ? (totalFake / totalNews) * 100 : 0,
    dailyIncrease: Math.round(Math.random() * 20) + 5,
    countryStats,
    highestFakeCountry
  }
}

// 创建饼图
const createPieChart = () => {
  if (!pieChart.value) return
  
  const ctx = pieChart.value.getContext('2d')
  if (!ctx) return
  
  pieChartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['真实新闻', '虚假新闻', '待判定'],
      datasets: [{
        data: [
          statistics.value.realNewsCount,
          statistics.value.fakeNewsCount,
          statistics.value.pendingNewsCount
        ],
        backgroundColor: [
          '#10B981', // 绿色
          '#EF4444', // 红色
          '#FBBF24'  // 黄色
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
        },
        tooltip: {
          callbacks: {
            label: function(context: any) {
              const value = context.raw
              const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
              const percentage = ((value / total) * 100).toFixed(1)
              return `${context.label}: ${value} (${percentage}%)`
            }
          }
        }
      }
    }
  })
}

// 创建柱状图
const createBarChart = () => {
  if (!barChart.value) return
  
  const ctx = barChart.value.getContext('2d')
  if (!ctx) return
  
  const countries = Object.keys(statistics.value.countryStats)
  const realData = countries.map(country => statistics.value.countryStats[country].real)
  const fakeData = countries.map(country => statistics.value.countryStats[country].fake)
  
  barChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: countries,
      datasets: [
        {
          label: '真实新闻',
          data: realData,
          backgroundColor: '#10B981'
        },
        {
          label: '虚假新闻',
          data: fakeData,
          backgroundColor: '#EF4444'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          stacked: false
        },
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          }
        }
      },
      plugins: {
        legend: {
          position: 'top'
        }
      }
    }
  })
}

// 创建折线图
const createLineChart = () => {
  if (!lineChart.value) return
  
  const ctx = lineChart.value.getContext('2d')
  if (!ctx) return
  
  // 生成最近7天的模拟数据
  const labels = []
  const data = []
  const today = new Date()
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    labels.push(date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }))
    data.push(Math.round(Math.random() * 20) + 5)
  }
  
  lineChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: '每日虚假新闻数量',
        data,
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          }
        }
      }
    }
  })
}

// 销毁图表实例
const destroyCharts = () => {
  if (pieChartInstance) {
    pieChartInstance.destroy()
    pieChartInstance = null
  }
  if (barChartInstance) {
    barChartInstance.destroy()
    barChartInstance = null
  }
  if (lineChartInstance) {
    lineChartInstance.destroy()
    lineChartInstance = null
  }
}

onMounted(() => {
  generateMockStatistics()
  
  // 延迟创建图表，确保DOM已渲染
  setTimeout(() => {
    createPieChart()
    createBarChart()
    createLineChart()
  }, 100)
})

onUnmounted(() => {
  destroyCharts()
})
</script>

<style scoped>
/* 使用Tailwind CSS，无需额外样式 */
</style>