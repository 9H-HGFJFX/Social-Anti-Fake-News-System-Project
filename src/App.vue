<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- 导航栏 -->
    <header class="bg-white shadow-md">
      <div class="container mx-auto px-4 py-3">
        <nav class="flex justify-between items-center">
          <!-- 品牌标识 -->
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              真
            </div>
            <h1 class="text-xl font-bold text-gray-800">新闻真实性检测平台</h1>
          </div>
          
          <!-- 桌面端导航菜单 -->
          <div class="hidden md:flex items-center space-x-6">
            <router-link 
              to="/" 
              class="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              active-class="text-blue-600 border-b-2 border-blue-600 pb-1"
            >
              新闻列表
            </router-link>
            <router-link 
              to="/dashboard" 
              class="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              active-class="text-blue-600 border-b-2 border-blue-600 pb-1"
            >
              数据统计
            </router-link>
            <div class="relative">
              <button class="flex items-center space-x-1 text-gray-700 hover:text-blue-600">
                <span class="font-medium">关于</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>
            </div>
          </div>
          
          <!-- 移动端菜单按钮 -->
          <div class="md:hidden">
            <button 
              @click="mobileMenuOpen = !mobileMenuOpen"
              class="text-gray-700 hover:text-blue-600 focus:outline-none"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"></path>
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </nav>
        
        <!-- 移动端导航菜单 -->
        <div v-if="mobileMenuOpen" class="md:hidden mt-4 pb-2 space-y-2">
          <router-link 
            to="/" 
            class="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700"
            active-class="bg-blue-50 text-blue-600 font-medium"
            @click="mobileMenuOpen = false"
          >
            新闻列表
          </router-link>
          <router-link 
            to="/dashboard" 
            class="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700"
            active-class="bg-blue-50 text-blue-600 font-medium"
            @click="mobileMenuOpen = false"
          >
            数据统计
          </router-link>
          <div 
            class="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
          >
            关于
          </div>
        </div>
      </div>
    </header>
    
    <!-- 主要内容区域 -->
    <main class="flex-grow">
      <router-view />
    </main>
    
    <!-- 页脚 -->
    <footer class="bg-gray-800 text-white py-8">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 class="text-lg font-semibold mb-4">关于平台</h3>
            <p class="text-gray-300 text-sm">
              新闻真实性检测平台致力于通过用户协作的方式识别和筛选假新闻，
              提供一个透明、可靠的新闻环境。
            </p>
          </div>
          <div>
            <h3 class="text-lg font-semibold mb-4">快速链接</h3>
            <ul class="space-y-2 text-sm">
              <li><router-link to="/" class="text-gray-300 hover:text-white">新闻列表</router-link></li>
              <li><router-link to="/dashboard" class="text-gray-300 hover:text-white">数据统计</router-link></li>
              <li><a href="#" class="text-gray-300 hover:text-white">使用指南</a></li>
              <li><a href="#" class="text-gray-300 hover:text-white">隐私政策</a></li>
            </ul>
          </div>
          <div>
            <h3 class="text-lg font-semibold mb-4">联系我们</h3>
            <p class="text-gray-300 text-sm">
              如有问题或建议，请随时联系我们。<br>
              邮箱：contact@newsverify.com<br>
              电话：400-123-4567
            </p>
          </div>
        </div>
        <div class="mt-8 pt-6 border-t border-gray-700 text-center text-gray-400 text-sm">
          <p>© 2025 新闻真实性检测平台 版权所有</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 移动端菜单状态
const mobileMenuOpen = ref(false)
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
}

#app {
  height: 100%;
}
</style>