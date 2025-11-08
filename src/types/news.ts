// 新闻项类型定义
export interface NewsItem {
  id: string
  title: string
  summary: string
  content: string
  publishDate: string
  category: string
  country: string
  imageUrl: string
  fakePercentage: number
  authorName: string
  authorAvatar: string
  source: string
  tags: string[]
}

// 新闻详情类型定义（用于详情页）
export interface NewsDetailItem {
  id: string
  title: string
  content: string
  summary: string
  country: string
  status: string
  publishTime: string
  author: string
  imageUrl: string
  trueVotes: number
  fakeVotes: number
}

// 新闻详情数据映射类型（带索引签名）
export interface NewsDetailMap {
  [key: string]: NewsDetailItem
}

// 新闻统计数据类型
export interface NewsStatistics {
  totalNews: number
  fakeNewsCount: number
  realNewsCount: number
  fakePercentage: number
  categoryDistribution: Record<string, number>
  countryDistribution: Record<string, number>
  monthlyTrend: Array<{
    month: string
    newsCount: number
    fakePercentage: number
  }>
}