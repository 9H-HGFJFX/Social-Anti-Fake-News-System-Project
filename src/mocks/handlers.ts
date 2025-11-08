import { http, HttpResponse } from 'msw';

// 导出handlers数组，供browser.ts使用
// 定义API处理程序
const mockHandlers = [];
import dbData from '../../db.json';

// 定义数据类型
interface NewsItem {
  id: string;
  title: string;
  content: string;
  publishTime: string;
  country: string;
  status: string;
  imageUrl?: string;
  source?: string;
}

interface Vote {
  id: string;
  newsId: string;
  userId: string;
  voteType: '真实' | '虚假';
  voteTime: string;
}

interface Comment {
  id: string;
  newsId: string;
  userId: string;
  content: string;
  imageUrl?: string;
  commentTime: string;
  likes: number;
}

interface DbData {
  news: NewsItem[];
  votes: Vote[];
  comments: Comment[];
}

const { news, votes, comments } = dbData as DbData;

// 生成更多的投票和评论数据
const generateMockVotes = (newsId: string, count: number): Vote[] => {
  const mockVotes: Vote[] = [];
  for (let i = 0; i < count; i++) {
    mockVotes.push({
      id: `v_${newsId}_${i}`,
      newsId,
      userId: `user_${Math.floor(Math.random() * 1000)}`,
      voteType: Math.random() > 0.5 ? '真实' : '虚假',
      voteTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')
    });
  }
  return mockVotes;
};

const generateMockComments = (newsId: string, count: number): Comment[] => {
  const mockComments: Comment[] = [];
  for (let i = 0; i < count; i++) {
    mockComments.push({
      id: `c_${newsId}_${i}`,
      newsId,
      userId: `user_${Math.floor(Math.random() * 1000)}`,
      content: `这是对新闻${newsId}的第${i+1}条评论，包含一些论证内容。${Math.random() > 0.7 ? '该新闻有可靠的信息来源。' : Math.random() > 0.5 ? '这个消息需要进一步核实。' : '内容看起来合理。'}`,
      imageUrl: Math.random() > 0.7 ? `https://picsum.photos/400/300?random=${newsId}_${i}` : '',
      commentTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' '),
      likes: Math.floor(Math.random() * 50)
    });
  }
  return mockComments;
};

// 为每条新闻生成足够的投票和评论
const allVotes: Vote[] = votes.concat(
  ...news.map(item => generateMockVotes(item.id, 25))
);

const allComments: Comment[] = comments.concat(
  ...news.map(item => generateMockComments(item.id, 45))
);

export const handlers = [
  // 获取新闻列表（支持分页和筛选）
  http.get('/api/news', ({ request }) => {
      const url = new URL(request.url);
      const page = parseInt(url.searchParams.get('page') || '1');
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
    const status = url.searchParams.get('status') || '';
      const country = url.searchParams.get('country') || '';
    
    // 筛选新闻
    let filteredNews = [...news];
    
    if (status) {
      filteredNews = filteredNews.filter(item => item.status === status);
    }
    
    if (country) {
      filteredNews = filteredNews.filter(item => item.country === country);
    }
    
    // 分页
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedNews = filteredNews.slice(startIndex, endIndex);
    
    return HttpResponse.json({
      news: paginatedNews,
      total: filteredNews.length,
      page,
      pageSize
    });
  }),
  
  // 获取新闻详情
  http.get('/api/news/:id', ({ params }) => {
      const { id } = params;
    const newsItem = news.find(item => item.id === id);
    
    if (!newsItem) {
      return HttpResponse.json({ message: '新闻不存在' }, { status: 404 });
    }
    
    return HttpResponse.json(newsItem);
  }),
  
  // 获取新闻的投票统计
  http.get('/api/news/:id/votes', ({ params }) => {
      const { id } = params;
    const newsVotes = allVotes.filter(vote => vote.newsId === id);
    
    const realVotes = newsVotes.filter(vote => vote.voteType === '真实').length;
    const fakeVotes = newsVotes.filter(vote => vote.voteType === '虚假').length;
    
    return HttpResponse.json({
      trueVotes: realVotes,
      fakeVotes,
      totalVotes: newsVotes.length
    });
  }),
  
  // 获取新闻的评论列表
  http.get('/api/news/:id/comments', ({ params, request }) => {
      const { id } = params;
      const url = new URL(request.url);
      const page = parseInt(url.searchParams.get('page') || '1');
      const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
    
    const newsComments = allComments.filter(comment => comment.newsId === id);
    
    // 按时间倒序排列
    newsComments.sort((a, b) => new Date(b.commentTime).getTime() - new Date(a.commentTime).getTime());
    
    // 分页
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedComments = newsComments.slice(startIndex, endIndex);
    
    return HttpResponse.json({
      comments: paginatedComments,
      total: newsComments.length,
      page,
      pageSize
    });
  }),
  
  // 提交投票
  http.post('/api/news/:id/vote', () => {
    // 这里简化处理，实际应用中应该检查用户是否已投票
    return HttpResponse.json({ success: true, message: '投票成功' });
  }),
  
  // 提交评论
  http.post('/api/news/:id/comment', () => {
    // 这里简化处理，实际应用中应该处理评论内容并保存
    return HttpResponse.json({ success: true, message: '评论成功' });
  }),
  
  // 获取统计数据
  http.get('/api/statistics', () => {
    const totalNews = news.length;
    const realNewsCount = news.filter(item => item.status === '真实').length;
    const fakeNewsCount = news.filter(item => item.status === '虚假').length;
    const pendingNewsCount = news.filter(item => item.status === '待判定').length;
    
    // 计算各国统计数据
    const countryStats: Record<string, { real: number; fake: number; realPercentage: number }> = {};
    
    news.forEach(item => {
      if (!countryStats[item.country]) {
        countryStats[item.country] = { real: 0, fake: 0, realPercentage: 0 };
      }
      
      if (item.status === '真实') {
        countryStats[item.country].real++;
      } else if (item.status === '虚假') {
        countryStats[item.country].fake++;
      }
    });
    
    // 计算真实率
    Object.keys(countryStats).forEach(country => {
      const { real, fake } = countryStats[country];
      const total = real + fake;
      countryStats[country].realPercentage = total > 0 ? (real / total) * 100 : 0;
    });
    
    const statistics = {
      totalNews,
      realNewsCount,
      fakeNewsCount,
      pendingNewsCount,
      realPercentage: totalNews > 0 ? (realNewsCount / totalNews) * 100 : 0,
      fakePercentage: totalNews > 0 ? (fakeNewsCount / totalNews) * 100 : 0,
      dailyIncrease: Math.round(Math.random() * 20) + 5,
      countryStats,
      highestFakeCountry: Object.entries(countryStats)
        .sort(([,a], [,b]) => {
          const aFakeRate = a.fake / (a.real + a.fake || 1);
          const bFakeRate = b.fake / (b.real + b.fake || 1);
          return bFakeRate - aFakeRate;
        })[0]?.[0] || ''
    };
    return HttpResponse.json(statistics);
  }),
  
  // 获取国家列表
  http.get('/api/countries', () => {
    const countries = [...new Set(news.map(item => item.country))];
    return HttpResponse.json(countries);
  })
];