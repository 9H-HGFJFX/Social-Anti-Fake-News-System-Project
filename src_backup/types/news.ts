// 新闻投票类型
export interface Votes {
  real: number
  fake: number
  doubt: number
}

// 评论类型
export interface Comment {
  id: string
  content: string
  userName: string
  userAvatar: string
  createdAt: string
}

// 新闻项类型
export interface NewsItem {
  id: string
  title: string
  summary: string
  content: string
  category: string
  publishDate: string
  imageUrl: string
  authorName: string
  authorTitle: string
  authorAvatar: string
  votes: Votes
  comments: Comment[]
  isConfirmedFake?: boolean
  country?: string
  // 计算属性
  fakePercentage?: number
}

// 新闻真实性分布
export interface RealityDistribution {
  real: number
  fake: number
  doubt: number
}

// 国家数据类型
export interface CountryData {
  name: string
  code: string
  newsCount: number
  fakeNewsCount: number
}