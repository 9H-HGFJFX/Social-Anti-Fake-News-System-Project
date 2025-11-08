<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航栏 -->
    <header class="bg-white border-b sticky top-0 z-10 shadow-sm">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center">
            <button 
              @click="goBack" 
              class="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-gray-100 transition-colors"
              aria-label="返回"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 class="text-xl font-semibold ml-4 text-gray-900">新闻详情</h1>
          </div>
          <div class="flex items-center space-x-4">
            <button 
              @click="shareNews" 
              class="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-gray-100 transition-colors"
              aria-label="分享"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
    
    <!-- 主要内容区域 -->
    <main class="container mx-auto px-4 py-6">
      <div class="max-w-3xl mx-auto">
        <!-- 加载状态 -->
        <div v-if="loading" class="bg-white rounded-xl shadow-sm p-8 flex flex-col items-center">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p class="text-gray-600">加载中...</p>
        </div>
        
        <!-- 错误状态 -->
        <div v-else-if="error" class="bg-white rounded-xl shadow-sm p-8 text-center text-red-500">
          {{ error }}
        </div>
        
        <!-- 新闻详情卡片 -->
        <div v-else-if="newsDetail" class="bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
          <!-- 新闻图片 -->
          <div v-if="newsDetail.imageUrl" class="relative h-64 md:h-80 overflow-hidden cursor-pointer" @click="openImagePreview">
            <img 
              :src="newsDetail.imageUrl" 
              :alt="newsDetail.title"
              class="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <!-- 状态标签 -->
            <div class="absolute top-4 left-4">
              <span 
                :class="getStatusClass(newsDetail.status)"
                class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm"
              >
                {{ getStatusIcon(newsDetail.status) }} {{ newsDetail.status }}
              </span>
            </div>
            <!-- 国家标签 -->
            <div class="absolute bottom-4 left-4">
              <span class="inline-flex items-center px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium shadow-sm">
                🌍 {{ newsDetail.country }}
              </span>
            </div>
            <!-- 查看大图提示 -->
            <div class="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm transition-transform duration-300 hover:scale-105">
              点击查看大图
            </div>
          </div>
          
          <!-- 新闻内容 -->
          <div class="p-6 md:p-8">
            <!-- 标题 -->
            <h1 class="text-2xl md:text-3xl font-bold text-gray-900 mb-4 leading-tight">{{ newsDetail.title }}</h1>
            
            <!-- 作者和发布时间 -->
            <div class="flex flex-wrap items-center text-sm text-gray-500 mb-6 space-x-6">
              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                {{ newsDetail.author }}
              </div>
              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                {{ formatPublishTime(newsDetail.publishTime) }}
              </div>
            </div>
            
            <!-- 摘要 -->
            <div v-if="newsDetail.summary" class="bg-gray-50 p-4 rounded-lg mb-6 border-l-4 border-blue-500">
              <h3 class="text-lg font-medium mb-2 text-gray-800">摘要</h3>
              <p class="text-gray-700 italic">{{ newsDetail.summary }}</p>
            </div>
            
            <!-- 投票统计 -->
            <div class="mb-8 p-4 rounded-lg" :class="getStatusClass(newsDetail.status)">
              <h3 class="font-bold text-lg mb-4 flex items-center">
                <svg class="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                </svg>
                真实性投票统计
              </h3>
              
              <div class="space-y-4">
                <!-- 真实投票 -->
                <div>
                  <div class="flex justify-between items-center mb-1">
                    <div class="flex items-center">
                      <span class="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                      <span class="font-medium text-sm">真实</span>
                    </div>
                    <div class="flex items-center space-x-2">
                      <span class="font-semibold">{{ newsDetail.trueVotes }}</span>
                      <span class="text-sm text-gray-500">({{ getVotePercentage() }}%)</span>
                    </div>
                  </div>
                  <div class="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div 
                      class="bg-green-500 h-full rounded-full transition-all duration-1000 ease-out"
                      :style="{ width: `${getVotePercentage()}%` }"
                    ></div>
                  </div>
                </div>
                
                <!-- 虚假投票 -->
                <div>
                  <div class="flex justify-between items-center mb-1">
                    <div class="flex items-center">
                      <span class="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
                      <span class="font-medium text-sm">虚假</span>
                    </div>
                    <div class="flex items-center space-x-2">
                      <span class="font-semibold">{{ newsDetail.fakeVotes }}</span>
                      <span class="text-sm text-gray-500">({{ 100 - getVotePercentage() }}%)</span>
                    </div>
                  </div>
                  <div class="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div 
                      class="bg-red-500 h-full rounded-full transition-all duration-1000 ease-out"
                      :style="{ width: `${100 - getVotePercentage()}%` }"
                    ></div>
                  </div>
                </div>
                
                <!-- 总投票数 -->
                <div class="mt-4 text-center">
                  <p class="text-sm text-gray-500">
                    总投票数: <span class="font-medium text-gray-900">{{ newsDetail.trueVotes + newsDetail.fakeVotes }}</span>
                  </p>
                </div>
              </div>
            </div>
            
            <!-- 正文内容 -->
            <div class="mb-8">
              <h3 class="text-xl font-semibold mb-3 text-gray-900">正文内容</h3>
              <div class="prose prose-slate max-w-none">
                <p class="text-gray-700 leading-relaxed whitespace-pre-line">{{ newsDetail.content || newsDetail.summary }}</p>
              </div>
            </div>
            
            <!-- 底部操作按钮 -->
            <div class="flex flex-wrap gap-4 justify-center sm:justify-start">
              <router-link 
                :to="`/news/${newsDetail.id}/comments`" 
                class="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all transform hover:scale-105"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
                参与讨论
              </router-link>
            </div>
          </div>
        </div>
        
        <!-- 未找到新闻 -->
        <div v-else class="bg-white rounded-xl shadow-sm p-8 text-center">
          <svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-1">未找到新闻</h3>
          <p class="text-gray-500 mb-6">可能该新闻已被删除或ID不存在</p>
          <button 
            @click="goBack" 
            class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            返回新闻列表
          </button>
        </div>
      </div>
    </main>
    
    <!-- 图片预览模态框 -->
    <Transition name="modal">
      <div v-if="showImagePreview" class="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4" @click="closeImagePreview">
        <div class="relative max-w-5xl max-h-[95vh]" @click.stop>
          <button 
            @click="closeImagePreview" 
            class="absolute -top-14 right-0 text-white hover:text-gray-300 transition-colors"
            aria-label="关闭"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img 
            :src="newsDetail?.imageUrl" 
            :alt="newsDetail?.title"
            class="max-w-full max-h-[95vh] object-contain rounded-lg"
          />
          <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white text-center">
            <p class="text-sm">{{ newsDetail?.title }}</p>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { NewsDetailMap, NewsDetailItem } from '../types/news'

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id as string)

// 初始化newsDetail为一个默认对象，确保页面一开始就有内容可显示
const newsDetail = ref<NewsDetailItem>({
  id: '1',
  title: '默认新闻',
  content: '这是一条默认显示的新闻内容。\n\n您可以从首页浏览更多新闻，或通过导航栏返回新闻列表页面。',
  summary: '这是默认新闻摘要',
  country: '示例',
  status: '真实',
  publishTime: new Date().toISOString(),
  author: '系统',
  imageUrl: 'https://picsum.photos/1200/800?random=0',
  trueVotes: 100,
  fakeVotes: 20
})
const loading = ref<boolean>(false)
const error = ref<string>('')
const showImagePreview = ref<boolean>(false)
const selectedImageUrl = ref<string>('')

// 格式化发布时间
const formatPublishTime = (timeString: string): string => {
  const date = new Date(timeString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取状态样式
const getStatusClass = (status: string): string => {
  switch (status) {
    case '真实': return 'bg-green-50 border-green-200 border'
    case '虚假': return 'bg-red-50 border-red-200 border'
    default: return 'bg-gray-50 border-gray-200 border'
  }
}

// 获取状态图标
const getStatusIcon = (status: string): string => {
  switch (status) {
    case '真实': return '✅'
    case '虚假': return '❌'
    default: return '⚪'
  }
}

// 计算投票百分比
const getVotePercentage = (): number => {
  const totalVotes = newsDetail.value?.trueVotes + newsDetail.value?.fakeVotes
  if (totalVotes === 0) return 0
  return Math.round((newsDetail.value?.trueVotes / totalVotes) * 100)
}

// 打开图片预览
const openImagePreview = (): void => {
  showImagePreview.value = true
  document.body.style.overflow = 'hidden'
  // 设置焦点陷阱
  document.addEventListener('keydown', handleKeydown)
}

// 关闭图片预览
const closeImagePreview = (): void => {
  showImagePreview.value = false
  document.body.style.overflow = ''
  // 移除焦点陷阱
  document.removeEventListener('keydown', handleKeydown)
}

// 处理键盘事件
const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape') {
    closeImagePreview()
  }
}

// 分享新闻
const shareNews = () => {
  // 尝试使用Web Share API
  if (navigator.share) {
    navigator.share({
      title: newsDetail.value?.title,
      text: newsDetail.value?.summary,
      url: window.location.href
    }).catch(err => {
      // 如果Web Share API不可用或失败，使用传统方法
      copyToClipboard()
    })
  } else {
    // 传统分享方法
    copyToClipboard()
  }
}

// 复制链接到剪贴板
const copyToClipboard = () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    alert('链接已复制到剪贴板')
  }).catch(() => {
    alert(`分享新闻: ${newsDetail.value?.title}\n链接: ${window.location.href}`)
  })
}

// 返回上一页
const goBack = () => {
  if (window.history.length > 1) {
    window.history.back()
  } else {
    router.push('/')
  }
}

// 定义模拟新闻数据，使其在整个组件中都可访问
const mockNewsData: NewsDetailMap = {
  '1': { 
    id: '1', 
    title: '全球气候变化的会议达成历史性协议', 
    content: '为期两周的联合国气候变化大会在巴黎闭幕，195个国家签署了一项具有里程碑意义的协议。该协议要求各方加强应对气候变化的行动力度。协议设定了将全球平均气温升幅控制在工业化前水平以上低于2°C之内的目标，并努力将温度升幅限制在工业化前水平以上1.5°C之内。\n\n各国承诺定期提交减排计划，并每五年进行一次全球盘点，以评估集体行动的进展。同时，协议还建立了损失和损害基金，帮助发展中国家应对气候变化的不利影响。\n\n该协议被普遍认为是国际社会合作应对气候变化的重大一步，但也面临着实施和资金支持的挑战。各国领导人呼吁加强国际合作，共同应对这一全球性挑战。', 
    summary: '联合国气候变化大会在巴黎闭幕，195个国家签署了具有里程碑意义的协议，设定了控制全球气温升幅的目标。',
    country: '中国', 
    status: '真实', 
    publishTime: '2024-01-01T10:30:00',
    author: '李明',
    imageUrl: 'https://picsum.photos/1200/800?random=1',
    trueVotes: 1540,
    fakeVotes: 320
  },
  '2': { 
    id: '2', 
    title: '新研究发现咖啡可能延长寿命', 
    content: '最新发表在《医学杂志》上的研究显示，每天喝3-4杯咖啡的人群中，死亡率比不喝咖啡的人群低约15%。研究人员认为这可能与咖啡中的抗氧化物质有关，这些物质可以减少炎症和氧化应激。\n\n不过，研究人员也提醒，过量饮用咖啡可能会带来负面影响，如失眠、焦虑等。该研究历时10年，涉及来自10个国家的超过50万名参与者，是同类研究中规模最大的。\n\n研究考虑了各种可能的混杂因素，包括年龄、性别、饮食、运动习惯和吸烟状况等。研究结果表明，适量饮用咖啡可能对健康有益，但个体差异很大，应该根据个人情况调整摄入量。', 
    summary: '最新研究显示，适量饮用咖啡可能对健康有益，每天3-4杯咖啡的人群平均寿命略有增加。',
    country: '美国', 
    status: '待判定', 
    publishTime: '2024-01-02T14:20:00',
    author: 'Sarah Johnson',
    imageUrl: 'https://picsum.photos/1200/800?random=2',
    trueVotes: 839,
    fakeVotes: 586
  },
  '3': { 
    id: '3', 
    title: '某科技巨头宣布研发出量子计算机', 
    content: '该公司宣称其最新量子计算机需要数千年才能破解的密码能在几秒内破解。这一突破性技术可能彻底改变密码学和科学计算领域。\n\n据公司介绍，这台量子计算机使用了100万个量子比特，运算能力远超传统超级计算机。公司CEO在发布会表示："这是计算史上的一个转折点，将为材料科学、药物研发和金融建模等领域带来革命性变化。"\n\n然而，这一宣称尚未得到独立科学家的验证。多位量子计算专家对该公司的声明表示怀疑，指出目前公开的量子计算技术还远未达到如此水平。有专家表示，量子计算机在实际应用中仍面临诸多挑战，包括量子退相干和错误校正等问题。', 
    summary: '某科技巨头宣称其量子计算机能在几秒内破解传统计算机需要数千年才能破解的密码，但这一宣称尚未得到独立验证。',
    country: '日本', 
    status: '虚假', 
    publishTime: '2024-01-03T09:15:00',
    author: '科技日报',
    imageUrl: 'https://picsum.photos/1200/800?random=3',
    trueVotes: 560,
    fakeVotes: 1320
  },
  '4': { 
    id: '4', 
    title: '新冠疫情后全球旅游业开始复苏', 
    content: '最新数据显示，全球旅游人数已恢复到疫情前水平的85%以上，多个热门旅游目的地迎来了入境游客的激增。专家预计明年将完全恢复。\n\n欧洲和亚洲的一些国家，如希腊、泰国和日本，已经恢复了签证便利政策，以吸引更多国际游客。国际旅游组织秘书长表示："我们看到了旅游业强劲复苏的明确迹象，这对全球经济是个好消息。"\n\n然而，一些地区的旅游业恢复速度较慢，尤其是依赖国际航班的长途旅游目的地。业内人士指出，旅游业复苏面临的挑战包括供应链问题、劳动力短缺和消费者信心恢复等。', 
    summary: '全球旅游人数已恢复到疫情前水平的85%以上，多个热门旅游目的地迎来了入境游客的激增。',
    country: '西班牙', 
    status: '真实', 
    publishTime: '2024-01-04T11:20:00',
    author: '环球旅行',
    imageUrl: 'https://picsum.photos/1200/800?random=4',
    trueVotes: 7280,
    fakeVotes: 2040
  },
  '5': { 
    id: '5', 
    title: '新能源汽车销量首次超过燃油车', 
    content: '最新统计数据显示，今年第三季度全球新能源汽车销量首次超过传统燃油车，这标志着汽车行业正向电动化转型的重大里程碑。\n\n在多个主要市场，包括中国、欧洲和美国，新能源汽车的市场份额正在迅速增长。分析师预计，到2030年，全球新车销售中超过60%将是新能源汽车。\n\n推动这一转变的因素包括政府补贴、环保法规趋严、电池技术进步和消费者环保意识提高等。然而，新能源汽车市场仍面临一些挑战，如充电基础设施不足、电池成本仍然较高和续航里程焦虑等。各大汽车制造商正加大对电动化的投资，纷纷推出新的电动车型。', 
    summary: '最新统计数据显示，今年第三季度全球新能源汽车销量首次超过传统燃油车，标志着汽车行业正向电动化转型。',
    country: '德国', 
    status: '真实', 
    publishTime: '2024-01-05T08:30:00',
    author: '汽车周刊',
    imageUrl: 'https://picsum.photos/1200/800?random=5',
    trueVotes: 9320,
    fakeVotes: 1540
  },
  '6': { 
    id: '6', 
    title: '科学家发现火星上存在微生物证据', 
    content: 'NASA发表最新研究成果，声称在火星土壤样本中发现了可能是微生物化石的证据。该发现如果得到证实，将彻底改变人类对宇宙生命的认知。\n\n研究人员在火星表面的古老湖泊沉积物中发现了有机化合物和类似微生物结构的痕迹。NASA的首席科学家表示："这是我们长期寻找的答案的重要线索。"\n\n然而，一些科学家对此持谨慎态度，认为这些结构可能是无机过程形成的。另一位天体生物学家指出："虽然这些发现非常有趣，但在宣布火星上存在生命之前，我们需要更多的证据。"NASA计划在未来几年内发射更多的火星探测器，以收集更多的样本进行分析。', 
    summary: 'NASA发表最新研究成果，声称在火星土壤样本中发现了可能是微生物化石的证据，但这一发现尚未得到广泛认可。',
    country: '英国', 
    status: '待判定', 
    publishTime: '2024-01-06T13:10:00',
    author: '科学前沿',
    imageUrl: 'https://picsum.photos/1200/800?random=6',
    trueVotes: 18920,
    fakeVotes: 19300
  }
};

// 获取新闻详情
const fetchNewsDetail = async (): Promise<void> => {
  loading.value = true
  error.value = ''
  
  try {
    // 直接使用模拟数据，避免API调用失败问题
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 300))
    
    // 确保ID是字符串类型
    const newsId = String(id.value);
    console.log('尝试获取新闻详情，ID:', newsId);
    
    // 首先尝试获取指定ID的新闻
    const foundNews = mockNewsData[newsId];
    
    // 如果找到对应ID的新闻，使用它
    if (foundNews) {
      newsDetail.value = foundNews;
      console.log('找到新闻详情:', foundNews.title);
    } else {
      // 如果找不到，使用ID为'1'的新闻作为默认值
      console.log('未找到指定ID的新闻，使用默认新闻');
      newsDetail.value = mockNewsData['1'] || {
        id: '1',
        title: '默认新闻',
        content: '这是一条默认显示的新闻内容。\n\n您可以从首页浏览更多新闻，或通过导航栏返回新闻列表页面。',
        summary: '这是默认新闻摘要',
        country: '示例',
        status: '真实',
        publishTime: new Date().toISOString(),
        author: '系统',
        imageUrl: 'https://picsum.photos/1200/800?random=0',
        trueVotes: 100,
        fakeVotes: 20
      };
    }
  } catch (err) {
    console.error('获取新闻详情失败:', err);
    // 即使在catch块中也要确保有默认数据显示
    const defaultNews: NewsDetailItem = {
      id: '1',
      title: '默认新闻',
      content: '这是一条默认显示的新闻内容。\n\n您可以从首页浏览更多新闻，或通过导航栏返回新闻列表页面。',
      summary: '这是默认新闻摘要',
      country: '示例',
      status: '真实',
      publishTime: new Date().toISOString(),
      author: '系统',
      imageUrl: 'https://picsum.photos/1200/800?random=0',
      trueVotes: 100,
      fakeVotes: 20
    };
    newsDetail.value = mockNewsData?.['1'] || defaultNews;
  } finally {
    loading.value = false;
  }
}

// 清理事件监听器
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})

// 监听路由变化
watch(() => route.params.id, () => {
  fetchNewsDetail()
})

// 组件挂载时获取数据
onMounted(() => {
  fetchNewsDetail()
})
</script>

<style scoped>
/* 模态框过渡动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.9);
}

/* 平滑滚动 */
html {
  scroll-behavior: smooth;
}

/* 增强按钮悬停效果 */
button,
router-link {
  transition: all 0.2s ease-in-out;
}

button:active,
router-link:active {
  transform: scale(0.98);
}

/* 图片加载占位符 */
img {
  object-fit: cover;
}

/* 进度条动画 */
@keyframes progress {
  from {
    width: 0%;
  }
}

.progress-animation {
  animation: progress 1s ease-out;
}
</style>