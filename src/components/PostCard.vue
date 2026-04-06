<script setup>
// 定义组件接收的“情报”
const props = defineProps({
  post: {
    type: Object,
    required: true
  }
})

// 定义要传给上级（App.vue）的动作
const emit = defineEmits(['like'])

// 复用之前的数字格式化逻辑
const formatNumber = (num) => {
  if (num >= 10000) {
    const val = (num / 10000).toFixed(1);
    return val.endsWith('.0') ? val.slice(0, -2) + 'w' : val + 'w';
  }
  return num;
}

const handleLike = () => {
  emit('like', props.post.id) // 告诉老板，哪个 ID 的卡片被点赞了
}
</script>

<template>
  <div @click="handleLike" :class="[
    'break-inside-avoid mb-4 rounded-2xl overflow-hidden transition-all duration-500 cursor-pointer active:scale-95 group',
    // 核心：半透明背景 + 磨砂模糊 + 极细边框
    'bg-white/5 backdrop-blur-lg border border-white/10 shadow-xl',
    // 悬停效果：发光并稍微提亮
    'hover:bg-white/10 hover:border-blue-500/40 hover:shadow-blue-500/20 hover:-translate-y-1'
  ]">
    <div class="relative aspect-[3/4] overflow-hidden">
      <div :class="['absolute inset-0 opacity-40', post.type === 'mission' ? 'bg-blue-600' : 'bg-indigo-600']"></div>

      <div class="absolute inset-0 flex items-center justify-center p-4">
        <span
          class="text-[10px] text-blue-200 font-mono italic text-center leading-tight tracking-tighter opacity-80 group-hover:opacity-100 transition-opacity">
          {{ post.title }}
        </span>
      </div>

      <div
        class="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-white/10 to-transparent pointer-events-none">
      </div>
    </div>

    <div class="p-3">
      <p class="text-[11px] text-slate-300 line-clamp-2 mb-3 font-light leading-relaxed">
        {{ post.content }}
      </p>

      <div class="flex justify-between items-center border-t border-white/5 pt-2">
        <div class="flex items-center space-x-2">
          <div
            class="w-4 h-4 rounded-full bg-blue-500/30 border border-blue-400/50 flex items-center justify-center text-[8px] text-blue-200">
            Y</div>
          <span class="text-[10px] text-slate-500 font-medium tracking-wider">YELAN</span>
        </div>

        <div
          :class="['flex items-center space-x-1 px-2 py-0.5 rounded-full transition-all', post.isLiked ? 'bg-rose-500/20 text-rose-400' : 'text-slate-500']">
          <span class="text-xs transition-transform duration-300" :class="{ 'scale-125': post.isLiked }">
            {{ post.isLiked ? '❤️' : '🤍' }}
          </span>
          <span class="text-[10px] font-bold">{{ formatNumber(post.likes) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>