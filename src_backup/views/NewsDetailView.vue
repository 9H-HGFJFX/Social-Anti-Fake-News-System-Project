<template>
  <div class="container mx-auto px-4 py-8">
    <router-link to="/" class="inline-block mb-4 text-blue-600 dark:text-blue-400 hover:underline">
      ← 返回首页
    </router-link>
    
    <div v-if="news" class="max-w-4xl mx-auto">
      <div class="mb-4 flex items-center">
        <span class="text-sm font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 px-2 py-1 rounded">
          {{ news.category }}
        </span>
        <span class="text-sm text-gray-500 dark:text-gray-400 ml-2">
          {{ formatDate(news.publishDate) }}
        </span>
      </div>
      
      <h1 class="text-3xl font-bold mb-4">{{ news.title }}</h1>
      
      <div class="flex items-center mb-6">
        <img :src="news.authorAvatar" :alt="news.authorName" class="w-10 h-10 rounded-full mr-3">
        <div>
          <p class="font-medium">{{ news.authorName }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ news.authorTitle }}</p>
        </div>
      </div>
      
      <img :src="news.imageUrl" :alt="news.title" class="w-full h-auto rounded-lg mb-6">
      
      <div class="prose prose-lg dark:prose-invert max-w-none mb-8">
        <div v-html="news.content"></div>
      </div>
      
      <!-- 真实性投票 -->
      <div class="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-8">
        <h2 class="text-xl font-bold mb-4">你认为这篇新闻的真实性如何？</h2>
        <div class="flex gap-4">
          <button 
            @click="voteNews('real')" 
            :class="['flex-1 py-3 px-4 rounded-md transition-colors', 
                    userVote === 'real' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100 hover:bg-green-200 dark:hover:bg-green-800']"
          >
            <div class="text-center">
              <div class="text-lg font-bold">{{ realVoteCount }}</div>
              <div class="text-sm">真实</div>
            </div>
          </button>
          <button 
            @click="voteNews('fake')" 
            :class="['flex-1 py-3 px-4 rounded-md transition-colors', 
                    userVote === 'fake' ? 'bg-red-500 text-white' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 hover:bg-red-200 dark:hover:bg-red-800']"
          >
            <div class="text-center">
              <div class="text-lg font-bold">{{ fakeVoteCount }}</div>
              <div class="text-sm">虚假</div>
            </div>
          </button>
          <button 
            @click="voteNews('doubt')" 
            :class="['flex-1 py-3 px-4 rounded-md transition-colors', 
                    userVote === 'doubt' ? 'bg-yellow-500 text-white' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100 hover:bg-yellow-200 dark:hover:bg-yellow-800']"
          >
            <div class="text-center">
              <div class="text-lg font-bold">{{ doubtVoteCount }}</div>
              <div class="text-sm">不确定</div>
            </div>
          </button>
        </div>
        <p v-if="userVote" class="mt-4 text-sm text-gray-600 dark:text-gray-300">
          你已投票：{{ getVoteLabel(userVote) }}
        </p>
      </div>
      
      <!-- 评论区 -->
      <div class="mb-8">
        <h2 class="text-xl font-bold mb-4">评论 ({{ comments.length }})</h2>
        
        <!-- 添加评论 -->
        <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
          <textarea 
            v-model="newComment" 
            placeholder="写下你的评论..." 
            class="w-full p-3 rounded-md border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            rows="3"
          ></textarea>
          <div class="flex justify-end mt-2">
            <button 
              @click="addComment" 
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
              :disabled="!newComment.trim()"
            >
              发表评论
            </button>
          </div>
        </div>
        
        <!-- 评论列表 -->
        <div v-if="comments.length > 0">
          <div v-for="comment in comments" :key="comment.id" class="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
            <div class="flex items-start">
              <img :src="comment.userAvatar" :alt="comment.userName" class="w-8 h-8 rounded-full mr-3">
              <div class="flex-1">
                <div class="flex justify-between">
                  <p class="font-medium">{{ comment.userName }}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ formatDate(comment.createdAt) }}</p>
                </div>
                <p class="mt-1 text-gray-700 dark:text-gray-300">{{ comment.content }}</p>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-gray-500 dark:text-gray-400 text-center py-8">
          暂无评论，快来发表第一条评论吧！
        </div>
      </div>
    </div>
    
    <div v-else class="text-center py-16">
      <p class="text-gray-500 dark:text-gray-400">新闻不存在或已被删除</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useNewsStore } from '../stores/news'
import type { NewsItem, Comment } from '../types/news'

const route = useRoute()
const newsStore = useNewsStore()
const news = ref<NewsItem | null>(null)
const comments = ref<Comment[]>([])
const newComment = ref('')
const userVote = ref<string | null>(null)

// 计算投票数
const realVoteCount = computed(() => {
  return news.value?.votes.real || 0
})

const fakeVoteCount = computed(() => {
  return news.value?.votes.fake || 0
})

const doubtVoteCount = computed(() => {
  return news.value?.votes.doubt || 0
})

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const getVoteLabel = (vote: string): string => {
  switch(vote) {
    case 'real': return '真实'
    case 'fake': return '虚假'
    case 'doubt': return '不确定'
    default: return ''
  }
}

const voteNews = (type: string) => {
  if (news.value && userVote.value !== type) {
    // 调用store方法进行投票
    newsStore.voteNews(news.value.id, type)
    userVote.value = type
    // 更新本地数据
    news.value = newsStore.getNewsById(news.value.id)
  }
}

const addComment = () => {
  if (news.value && newComment.value.trim()) {
    // 调用store方法添加评论
    newsStore.addComment(news.value.id, newComment.value.trim())
    newComment.value = ''
    // 更新本地评论列表
    comments.value = newsStore.getComments(news.value.id)
  }
}

onMounted(() => {
  const newsId = route.params.id as string
  news.value = newsStore.getNewsById(newsId)
  if (news.value) {
    comments.value = newsStore.getComments(newsId)
  }
})
</script>

<style scoped>
/* 组件特定样式可以在这里添加 */
</style>