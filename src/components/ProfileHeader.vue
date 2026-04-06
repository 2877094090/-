<script setup>
import { ref } from 'vue'

// ... 其他 import 和 props

// 【新增】显式声明 DOM 引用，变量名必须与模板中的 ref="xxx" 一致
const bannerInput = ref(null)
const avatarInput = ref(null)

// ... handleFileChange 等逻辑


const props = defineProps({
  user: { type: Object, required: true }
})

// 1. 初始化时从本地读取（如果有的话）
const avatarPreview = ref(localStorage.getItem('yelan_avatar') || null)
const bannerPreview = ref(localStorage.getItem('yelan_banner') || null)

const handleFileChange = (event, type) => {
  const file = event.target.files[0];
  if (file && file.type.startsWith('image/')) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const base64String = e.target.result;
      
      // 更新预览并存入本地
      if (type === 'avatar') {
        avatarPreview.value = base64String;
        localStorage.setItem('yelan_avatar', base64String);
      } else if (type === 'banner') {
        bannerPreview.value = base64String;
        localStorage.setItem('yelan_banner', base64String);
      }
    };
    
    // 将文件读取为 Base64
    reader.readAsDataURL(file);
  }
}

// 复用数字格式化
const formatNumber = (num) => {
  if (num >= 10000) {
    const val = (num / 10000).toFixed(1);
    return val.endsWith('.0') ? val.slice(0, -2) + 'w' : val + 'w';
  }
  return num;
}
</script>

<template>
    <div
        class="max-w-md mx-auto bg-slate-900/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 mb-6 overflow-visible">

        <div @click="bannerInput.click()" class="group h-40 relative cursor-pointer rounded-t-3xl overflow-hidden">
            <img v-if="bannerPreview" :src="bannerPreview"
                class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div v-else class="w-full h-full bg-gradient-to-br from-blue-600/20 to-indigo-900/40"></div>

            <div
                class="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                <span
                    class="text-xs text-white bg-white/20 px-4 py-2 rounded-full border border-white/30 backdrop-blur-md">更换特工壁纸</span>
            </div>
            <input type="file" ref="bannerInput" accept="image/*" @change="e => handleFileChange(e, 'banner')"
                class="hidden" />
        </div>

        <div class="relative px-6 pb-6">
            <div class="absolute -top-12 left-6">
                <div @click.stop="avatarInput.click()"
                    class="group/avatar w-24 h-24 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden shadow-[0_0_20px_rgba(59,130,246,0.5)] cursor-pointer relative">
                    <img v-if="avatarPreview" :src="avatarPreview" class="w-full h-full object-cover" />
                    <div v-else
                        class="flex items-center justify-center h-full text-3xl font-bold text-blue-400 bg-slate-800">Y
                    </div>
                    <div
                        class="absolute inset-0 bg-blue-900/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                        <span class="text-[10px] text-white font-bold">UPDATE</span>
                    </div>
                </div>
                <input type="file" ref="avatarInput" accept="image/*" @change="e => handleFileChange(e, 'avatar')"
                    class="hidden" />
            </div>

            <div class="pt-16">
                <div class="flex justify-between items-end mb-4">
                    <div>
                        <h1 class="text-3xl font-black text-white tracking-tighter">{{ user.name }}</h1>
                        <p class="text-blue-400/80 text-xs font-mono mt-1 uppercase tracking-widest">Top Secret Agent
                        </p>
                    </div>
                    <button
                        class="px-5 py-1.5 bg-blue-500/10 border border-blue-400/30 text-blue-300 rounded-xl text-xs font-bold hover:bg-blue-500 hover:text-white transition-all shadow-lg shadow-blue-500/10">
                        编辑资料
                    </button>
                </div>

                <p
                    class="text-slate-300 text-sm leading-relaxed italic font-light border-l-2 border-blue-500/50 pl-3 py-1 mb-6">
                    “{{ user.bio }}”
                </p>

                <div class="flex items-center justify-between bg-white/5 rounded-2xl p-4 border border-white/5">
                    <div v-for="(val, label) in user.stats" :key="label" class="text-center flex-1">
                        <span class="block font-black text-xl text-white">{{ formatNumber(val) }}</span>
                        <span class="text-[9px] text-slate-500 uppercase font-bold tracking-tighter">{{ label }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@keyframes pulse-slow {
  0%, 100% { border-color: rgba(30, 58, 138, 0.8); }
  50% { border-color: rgba(96, 165, 250, 0.6); }
}
.animate-pulse-slow {
  animation: pulse-slow 3s infinite ease-in-out;
}
</style>