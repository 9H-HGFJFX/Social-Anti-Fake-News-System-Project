import { defineStore } from 'pinia'
import type { NewsItem, NewsStatistics } from '../types/news'

// 模拟新闻数据
const mockNewsData: NewsItem[] = [
  {
    id: '1',
    title: '研究表明：每天喝一杯咖啡可延长寿命',
    summary: '最新医学研究显示，适量饮用咖啡可能对健康有益，每天一杯咖啡的人群平均寿命略有增加。',
    content: '详细的研究报告指出...',
    publishDate: '2024-01-15T08:30:00Z',
    category: '健康',
    country: '中国',
    imageUrl: '/coffee-study.jpg',
    fakePercentage: 25,
    authorName: '李明',
    authorAvatar: '/avatar-1.jpg',
    source: '健康时报',
    tags: ['咖啡', '健康', '研究']
  },
  {
    id: '2',
    title: '人工智能将在5年内取代50%的工作岗位',
    summary: '专家预测，随着AI技术的快速发展，大量传统工作将被自动化取代。',
    content: '行业分析报告显示...',
    publishDate: '2024-01-14T10:20:00Z',
    category: '科技',
    country: '美国',
    imageUrl: '/ai-future.jpg',
    fakePercentage: 75,
    authorName: 'Sarah Johnson',
    authorAvatar: '/avatar-2.jpg',
    source: '科技前沿',
    tags: ['人工智能', '就业', '未来']
  },
  {
    id: '3',
    title: '新环保材料可完全降解塑料',
    summary: '科学家研发出一种新型环保材料，能够在自然环境中快速降解传统塑料。',
    content: '实验室测试结果表明...',
    publishDate: '2024-01-13T14:15:00Z',
    category: '环境',
    country: '日本',
    imageUrl: '/eco-material.jpg',
    fakePercentage: 30,
    authorName: '佐藤健太',
    authorAvatar: '/avatar-3.jpg',
    source: '绿色科技',
    tags: ['环保', '塑料', '降解']
  }
]

export const useNewsStore = defineStore('news', {
  state: () => ({
    newsList: mockNewsData,
    loading: false,
    error: null as string | null
  }),

  getters: {
    getNewsList(): NewsItem[] {
      return this.newsList
    },

    getNewsById: (state) => (id: string): NewsItem | undefined => {
      return state.newsList.find(news => news.id === id)
    },

    getStatistics(): NewsStatistics {
      const totalNews = this.newsList.length
      const fakeNewsCount = this.newsList.filter(news => news.fakePercentage > 50).length
      const realNewsCount = totalNews - fakeNewsCount
      const fakePercentage = totalNews > 0 ? (fakeNewsCount / totalNews) * 100 : 0

      // 计算分类分布
      const categoryDistribution: Record<string, number> = {}
      this.newsList.forEach(news => {
        categoryDistribution[news.category] = (categoryDistribution[news.category] || 0) + 1
      })

      // 计算国家分布
      const countryDistribution: Record<string, number> = {}
      this.newsList.forEach(news => {
        countryDistribution[news.country] = (countryDistribution[news.country] || 0) + 1
      })

      // 模拟月度趋势
      const monthlyTrend = [
        { month: '2024-01', newsCount: 15, fakePercentage: 45 },
        { month: '2024-02', newsCount: 12, fakePercentage: 50 },
        { month: '2024-03', newsCount: 18, fakePercentage: 42 }
      ]

      return {
        totalNews,
        fakeNewsCount,
        realNewsCount,
        fakePercentage,
        categoryDistribution,
        countryDistribution,
        monthlyTrend
      }
    }
  },

  actions: {
    async fetchNewsList() {
      this.loading = true
      try {
        // 模拟API请求延迟
        await new Promise(resolve => setTimeout(resolve, 500))
        // 使用模拟数据
        this.newsList = mockNewsData
      } catch (error) {
        this.error = error instanceof Error ? error.message : '获取新闻列表失败'
        console.error('Failed to fetch news list:', error)
      } finally {
        this.loading = false
      }
    },

    async fetchNewsDetail(id: string) {
      this.loading = true
      try {
        // 模拟API请求延迟
        await new Promise(resolve => setTimeout(resolve, 300))
        return this.getNewsById(id)
      } catch (error) {
        this.error = error instanceof Error ? error.message : '获取新闻详情失败'
        console.error(`Failed to fetch news detail for ID ${id}:`, error)
        return undefined
      } finally {
        this.loading = false
      }
    },

    updateFakePercentage(id: string, newPercentage: number) {
      const news = this.newsList.find(item => item.id === id)
      if (news) {
        news.fakePercentage = Math.max(0, Math.min(100, newPercentage))
      }
    }
  }
})