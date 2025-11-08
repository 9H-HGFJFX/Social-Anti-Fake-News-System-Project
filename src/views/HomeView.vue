<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部筛选栏 -->
    <div class="bg-white border-b sticky top-0 z-10 shadow-sm">
      <div class="container mx-auto px-4 py-3">
        <div class="flex flex-wrap items-center gap-4">
          <!-- 真实性筛选 -->
          <div class="flex items-center space-x-2">
            <span class="text-sm font-medium text-gray-700 whitespace-nowrap">新闻真实性:</span>
            <div class="flex bg-gray-100 rounded-full p-1">
              <button 
                v-for="status in statusOptions" 
                :key="status.value"
                @click="statusFilter = status.value"
                :class="[
                  'px-3 py-1 rounded-full text-sm transition-all',
                  statusFilter === status.value 
                    ? 'bg-white shadow-sm font-medium' 
                    : 'text-gray-600 hover:text-gray-900'
                ]"
              >
                {{ status.label }}
              </button>
            </div>
          </div>
          
          <!-- 国家筛选 -->
          <div class="flex-grow min-w-0">
            <div class="relative">
              <select 
                v-model="countryFilter" 
                class="w-full py-2 pl-3 pr-10 bg-gray-100 rounded-lg border-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none"
                @change="applyFilters"
              >
                <option value="">全部国家</option>
                <option v-for="country in countries" :key="country" :value="country">
                  {{ country }}
                </option>
              </select>
              <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </div>
            </div>
          </div>
          
          <!-- 每页显示数量 -->
          <div class="hidden sm:block">
            <div class="flex items-center space-x-2">
              <span class="text-sm text-gray-600">每页:</span>
              <div class="flex bg-gray-100 rounded-lg overflow-hidden">
                <button 
                  v-for="size in pageSizeOptions" 
                  :key="size"
                  @click="pageSize = size"
                  :class="[
                    'px-3 py-1 text-sm',
                    pageSize === size 
                      ? 'bg-white shadow-sm font-medium' 
                      : 'text-gray-600 hover:text-gray-900'
                  ]"
                >
                  {{ size }}条
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 主要内容区域 -->
    <div class="container mx-auto px-4 py-6">
      <!-- 加载状态 -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p class="ml-3 text-gray-600">加载中...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="text-center py-20 bg-white rounded-lg shadow text-red-500">
        {{ error }}
      </div>
      
      <!-- 无数据状态 -->
      <div v-else-if="paginatedNews.length === 0" class="text-center py-20 bg-white rounded-lg shadow">
        <svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <h3 class="text-lg font-medium text-gray-900 mb-1">暂无新闻</h3>
        <p class="text-gray-500">当前筛选条件下没有找到相关新闻</p>
      </div>
      
      <!-- 新闻网格 -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div 
          v-for="news in paginatedNews" 
          :key="news.id"
          class="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
        >
          <router-link :to="`/news/${news.id}`" class="block h-full flex flex-col">
            <!-- 新闻图片 -->
            <div class="relative h-48 overflow-hidden">
              <img 
                :src="news.imageUrl" 
                :alt="news.title"
                class="w-full h-full object-cover transition-transform hover:scale-105"
              />
              <!-- 国家标签 -->
              <div class="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs font-medium px-2 py-1 rounded-full shadow-sm">
                {{ news.country }}
              </div>
              <!-- 投票数标签 -->
              <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-xs font-medium px-2 py-1 rounded-full shadow-sm">
                <span class="flex items-center">
                  <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                  {{ news.trueVotes + news.fakeVotes }}
                </span>
              </div>
            </div>
            
            <!-- 新闻内容 -->
            <div class="p-4 flex-grow flex flex-col">
              <!-- 状态标签 -->
              <div class="mb-2 flex items-center">
                <span 
                  :class="{
                    'bg-green-100 text-green-800': news.status === '真实',
                    'bg-red-100 text-red-800': news.status === '虚假',
                    'bg-gray-100 text-gray-800': news.status === '待判定'
                  }" 
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                >
                  {{ getStatusText(news.status) }}
                </span>
              </div>
              
              <!-- 标题 -->
              <h3 class="font-bold text-lg mb-2 line-clamp-2 flex-grow">{{ news.title }}</h3>
              
              <!-- 摘要 -->
              <p class="text-gray-600 text-sm mb-3 line-clamp-3">{{ news.summary }}</p>
              
              <!-- 底部信息 -->
              <div class="flex items-center justify-between text-xs text-gray-500 mt-auto">
                <span>{{ news.author }}</span>
                <span>{{ formatDate(news.publishTime) }}</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
      
      <!-- 分页 -->
      <div v-if="!loading && totalPages > 1" class="mt-10 flex justify-center">
        <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
          <button
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
          >
            <span class="sr-only">上一页</span>
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
          </button>
          
          <button
            v-for="page in visiblePages"
            :key="page"
            @click="changePage(page)"
            :class="[
              'relative inline-flex items-center px-4 py-2 border text-sm font-medium',
              currentPage === page
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
            ]"
          >
            {{ page }}
          </button>
          
          <button
            @click="changePage(currentPage + 1)"
            :disabled="currentPage >= totalPages"
            class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
          >
            <span class="sr-only">下一页</span>
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
            </svg>
          </button>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const newsList = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const countries = ref<string[]>([])

// 筛选条件
const statusFilter = ref('')
const countryFilter = ref('')
const pageSize = ref(8)
const currentPage = ref(1)
const totalCount = ref(0)
const totalPages = ref(1)

// 状态选项
const statusOptions = [
  { value: '', label: '全部' },
  { value: '真实', label: '真实' },
  { value: '虚假', label: '虚假' },
  { value: '待判定', label: '待判定' }
]

// 每页显示数量选项
const pageSizeOptions = [4, 8, 12, 16]

// 获取所有国家列表
const allCountries = computed(() => {
  const countrySet = new Set(newsList.value.map(item => item.country))
  return Array.from(countrySet)
})

// 筛选后的新闻
const filteredNews = computed(() => {
  return newsList.value.filter(item => {
    const statusMatch = !statusFilter.value || item.status === statusFilter.value
    const countryMatch = !countryFilter.value || item.country === countryFilter.value
    return statusMatch && countryMatch
  })
})

// 分页后的新闻
const paginatedNews = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredNews.value.slice(start, end)
})

// 可见的分页按钮
const visiblePages = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const pages = []
  
  // 总是显示第一页
  if (total > 0) pages.push(1)
  
  // 显示当前页附近的页码
  if (current > 3) pages.push('...')
  
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  
  for (let i = start; i <= end; i++) {
    if (!pages.includes(i)) {
      pages.push(i)
    }
  }
  
  if (current < total - 2) pages.push('...')
  
  // 总是显示最后一页
  if (total > 1 && !pages.includes(total)) {
    pages.push(total)
  }
  
  return pages
})

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap = {
    '真实': '真实 ✅',
    '虚假': '虚假 ❌',
    '待判定': '待判定 ⚪'
  }
  return statusMap[status as keyof typeof statusMap] || status
}

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 获取新闻列表
const fetchNews = async () => {
  loading.value = true
  error.value = ''
  try {
    const response = await fetch(`/api/news?page=${currentPage.value}&pageSize=${pageSize.value}&status=${statusFilter.value}&country=${countryFilter.value}`)
    
    // 检查响应是否为JSON
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('响应不是有效的JSON')
    }
    
    const data = await response.json()
    newsList.value = data.news || []
    totalCount.value = data.total || 0
    totalPages.value = Math.ceil(totalCount.value / pageSize.value)
    
    // 更新国家列表
    if (newsList.value.length > 0) {
      countries.value = Array.from(new Set(newsList.value.map(item => item.country)))
    } else {
      // 使用默认国家列表作为后备
      countries.value = ['美国', '中国', '英国', '俄罗斯', '法国', '日本', '印度', '巴西', '德国', '澳大利亚']
    }
  } catch (err) {
    console.error('获取新闻失败:', err)
    
    // 使用丰富的模拟数据作为后备
    newsList.value = [
      {
        id: '1', 
        title: '全球气候变化会议达成历史性协议', 
        content: '为期两周的联合国气候变化大会在巴黎闭幕，195个国家签署了一项具有里程碑意义的协议。该协议要求各方加强应对气候变化的行动力度。协议设定了将全球平均气温升幅控制在工业化前水平以上低于2°C之内的目标，并努力将温度升幅限制在工业化前水平以上1.5°C之内。', 
        summary: '联合国气候变化大会在巴黎闭幕，195个国家签署了一项具有里程碑意义的协议，设定了将全球平均气温升幅控制在工业化前水平以上低于2°C之内的目标。',
        country: '中国', 
        status: '真实', 
        publishTime: '2025-11-20',
        author: '李明',
        imageUrl: 'https://picsum.photos/seed/news1/800/600',
        trueVotes: 1540,
        fakeVotes: 320
      },
      {
        id: '2', 
        title: '新研究发现咖啡可能延长寿命', 
        content: '最新发表在《医学杂志》上的研究显示，每天喝3-4杯咖啡的人群中，死亡率比不喝咖啡的人群低约15%。研究人员认为这可能与咖啡中的抗氧化物质有关，这些物质可以减少炎症和氧化应激。不过，研究人员也提醒，过量饮用咖啡可能会带来负面影响，如失眠、焦虑等。', 
        summary: '最新研究显示，适量饮用咖啡可能对健康有益，每天3-4杯咖啡的人群平均寿命略有增加。',
        country: '美国', 
        status: '待判定', 
        publishTime: '2025-11-21',
        author: 'Sarah Johnson',
        imageUrl: 'https://picsum.photos/seed/news2/800/600',
        trueVotes: 839,
        fakeVotes: 586
      },
      {
        id: '3', 
        title: '某科技巨头宣布研发出量子计算机', 
        content: '该公司宣称其最新量子计算机需要数千年才能破解的密码能在几秒内破解。这一突破性技术可能彻底改变密码学和科学计算领域。据公司介绍，这台量子计算机使用了100万个量子比特，运算能力远超传统超级计算机。然而，这一宣称尚未得到独立科学家的验证。', 
        summary: '某科技巨头宣称其量子计算机能在几秒内破解传统计算机需要数千年才能破解的密码，但这一宣称尚未得到独立验证。',
        country: '日本', 
        status: '虚假', 
        publishTime: '2025-11-23',
        author: '科技日报',
        imageUrl: 'https://picsum.photos/seed/news3/800/600',
        trueVotes: 560,
        fakeVotes: 1320
      },
      {
        id: '4', 
        title: '新冠疫情后全球旅游业开始复苏', 
        content: '最新数据显示，全球旅游人数已恢复到疫情前水平的85%以上，多个热门旅游目的地迎来了入境游客的激增。专家预计明年将完全恢复。欧洲和亚洲的一些国家，如希腊、泰国和日本，已经恢复了签证便利政策，以吸引更多国际游客。', 
        summary: '全球旅游人数已恢复到疫情前水平的85%以上，多个热门旅游目的地迎来了入境游客的激增，专家预计明年将完全恢复。',
        country: '西班牙', 
        status: '真实', 
        publishTime: '2025-11-24',
        author: '环球旅行',
        imageUrl: 'https://picsum.photos/seed/news4/800/600',
        trueVotes: 7280,
        fakeVotes: 2040
      },
      {
        id: '5', 
        title: '新能源汽车销量首次超过燃油车', 
        content: '最新统计数据显示，今年第三季度全球新能源汽车销量首次超过传统燃油车，这标志着汽车行业正向电动化转型的重大里程碑。在多个主要市场，包括中国、欧洲和美国，新能源汽车的市场份额正在迅速增长。分析师预计，到2030年，全球新车销售中超过60%将是新能源汽车。', 
        summary: '最新统计数据显示，今年第三季度全球新能源汽车销量首次超过传统燃油车，标志着汽车行业正向电动化转型。',
        country: '德国', 
        status: '真实', 
        publishTime: '2025-11-05',
        author: '汽车周刊',
        imageUrl: 'https://picsum.photos/seed/news5/800/600',
        trueVotes: 9320,
        fakeVotes: 1540
      },
      {
        id: '6', 
        title: '科学家发现火星上存在微生物证据', 
        content: 'NASA发表最新研究成果，声称在火星土壤样本中发现了可能是微生物化石的证据。该发现如果得到证实，将彻底改变人类对宇宙生命的认知。研究人员在火星表面的古老湖泊沉积物中发现了有机化合物和类似微生物结构的痕迹。不过，一些科学家对此持谨慎态度，认为这些结构可能是无机过程形成的。', 
        summary: 'NASA发表最新研究成果，声称在火星土壤样本中发现了可能是微生物化石的证据，但这一发现尚未得到广泛认可。',
        country: '英国', 
        status: '待判定', 
        publishTime: '2025-11-06',
        author: '科学前沿',
        imageUrl: 'https://picsum.photos/seed/news6/800/600',
        trueVotes: 18920,
        fakeVotes: 19300
      },
      {
        id: '7', 
        title: '人工智能系统通过医学执照考试', 
        content: '某公司开发的AI系统在最新的医学执照考试中取得了超过人类平均水平的成绩。专家认为这可能为医疗诊断带来重大变革。该AI系统不仅能够回答医学理论问题，还能分析复杂的医学案例和图像数据。研究人员表示，AI不会取代医生，而是作为辅助工具帮助医生做出更准确的诊断。', 
        summary: '某公司开发的AI系统在医学执照考试中取得了超过人类平均水平的成绩，可能为医疗诊断带来重大变革。',
        country: '法国', 
        status: '真实', 
        publishTime: '2025-11-07',
        author: '医疗科技',
        imageUrl: 'https://picsum.photos/seed/news7/800/600',
        trueVotes: 11230,
        fakeVotes: 1890
      },
      {
        id: '8', 
        title: '全球粮食产量创历史新高', 
        content: '联合国粮农组织发布报告称，尽管面临气候变化挑战，今年全球粮食产量仍创历史新高，首次突破30亿吨大关。主要原因是农业技术的进步，包括基因改良作物和精准农业技术的广泛应用。不过，报告也警告，粮食分配不均的问题仍然存在，全球仍有8亿多人面临饥饿问题。', 
        summary: '联合国粮农组织发布报告称，今年全球粮食产量创历史新高，首次突破30亿吨大关，但粮食分配不均问题仍然存在。',
        country: '印度', 
        status: '待判定', 
        publishTime: '2025-11-08',
        author: '农业时报',
        imageUrl: 'https://picsum.photos/seed/news8/800/600',
        trueVotes: 5240,
        fakeVotes: 6540
      },
      {
        id: '9', 
        title: '首个商业太空旅游航班成功返回地球', 
        content: '某航天公司的首个商业太空旅游航班成功完成12天的太空之旅并安全返回地球。船上载有4名乘客，他们支付了每张2500万美元的票价，体验了失重状态和地球全景。这标志着太空旅游从概念走向现实。公司计划在明年推出更多的商业太空旅游航班，并希望未来能够降低票价，让更多人有机会体验太空旅行。', 
        summary: '某航天公司的首个商业太空旅游航班成功完成12天的太空之旅并安全返回地球，标志着太空旅游从概念走向现实。',
        country: '俄罗斯', 
        status: '真实', 
        publishTime: '2025-11-09',
        author: '航天科技',
        imageUrl: 'https://picsum.photos/seed/news9/800/600',
        trueVotes: 12560,
        fakeVotes: 3450
      },
      {
        id: '10', 
        title: '新型癌症治疗方法临床试验取得突破性进展', 
        content: '一项针对晚期肺癌患者的临床试验显示，一种新型免疫疗法与靶向药物联合使用的治疗方案，使患者的5年生存率从15%提高到45%。研究人员表示，这一突破性进展为癌症治疗开辟了新的方向。该治疗方法通过激活患者自身的免疫系统来攻击癌细胞，同时使用靶向药物抑制肿瘤生长。目前，这一治疗方案已提交监管部门审批。', 
        summary: '一项针对晚期肺癌患者的临床试验显示，一种新型免疫疗法与靶向药物联合使用的治疗方案，使患者的5年生存率显著提高。',
        country: '澳大利亚', 
        status: '待判定', 
        publishTime: '2025-11-10',
        author: '医学前沿',
        imageUrl: 'https://picsum.photos/seed/news10/800/600',
        trueVotes: 8760,
        fakeVotes: 4320
      },
      {
        id: '11', 
        title: '首个能自我修复的建筑材料问世', 
        content: '科学家研发出一种新型混凝土材料，能够在出现裂缝后自动修复。这种材料中添加了特殊的细菌，当混凝土出现裂缝并接触到水时，细菌会被激活并产生碳酸钙，从而填补裂缝。这一创新有望显著延长建筑物的使用寿命，并减少维护成本。研究团队正在与建筑公司合作，计划在未来两年内将这一技术应用到实际建筑中。', 
        summary: '科学家研发出一种新型混凝土材料，能够在出现裂缝后自动修复，有望显著延长建筑物的使用寿命并减少维护成本。',
        country: '意大利', 
        status: '真实', 
        publishTime: '2025-11-11',
        author: '建筑科技',
        imageUrl: 'https://picsum.photos/seed/news11/800/600',
        trueVotes: 4560,
        fakeVotes: 1230
      },
      {
        id: '12', 
        title: '全球首例猪心脏移植人类手术成功', 
        content: '美国一家医院成功完成了全球首例猪心脏移植人类手术。接受移植的患者在手术后情况稳定。这头猪的基因经过编辑，以减少人体的排斥反应。这一突破为解决器官捐献短缺问题带来了新的希望。专家表示，尽管这只是初步成功，但它标志着异种器官移植领域的重大进步。', 
        summary: '美国一家医院成功完成了全球首例猪心脏移植人类手术，为解决器官捐献短缺问题带来了新的希望。',
        country: '美国', 
        status: '真实', 
        publishTime: '2025-11-12',
        author: '医学时报',
        imageUrl: 'https://picsum.photos/seed/news12/800/600',
        trueVotes: 15670,
        fakeVotes: 3450
      }
    ]
    totalCount.value = newsList.value.length
    totalPages.value = Math.ceil(totalCount.value / pageSize.value)
    countries.value = ['美国', '中国', '英国', '俄罗斯', '法国', '日本', '印度', '巴西', '德国', '澳大利亚', '西班牙', '意大利']
  } finally {
    loading.value = false
  }
}

// 应用筛选条件
const applyFilters = () => {
  currentPage.value = 1
  // 重新计算总页数
  totalCount.value = filteredNews.value.length
  totalPages.value = Math.ceil(totalCount.value / pageSize.value)
}

// 更改分页
const changePage = (page: number | string) => {
  if (typeof page === 'number' && page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

// 监听筛选条件变化
watch([statusFilter, countryFilter], () => {
  applyFilters()
})

// 监听每页数量变化
watch(pageSize, () => {
  applyFilters()
})

// 监听路由变化
watch(() => router.currentRoute.value, () => {
  // 保持筛选状态
}, { immediate: true })

// 组件挂载时获取数据
onMounted(() => {
  fetchNews()
})
</script>

<style scoped>
/* 自定义滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 平滑过渡效果 */
* {
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

/* 加载动画增强 */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.loading-skeleton {
  animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>