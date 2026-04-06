<script setup>
import { ref,computed, onMounted, onUnmounted,nextTick } from 'vue'
import { useIntel } from '../hooks/useIntel'


// 拖拽相关逻辑----start
const isChatOpen = ref(false)
const avatarUrl = ref('/floating_logo.png') // 确保图片在 public 文件夹下
const agentRef = ref(null)
const position = ref({ x: window.innerWidth - 80, y: window.innerHeight - 150 })
let isDragging = false
let startOffset = { x: 0, y: 0 }

const onMouseDown = (e) => {
  isDragging = true
  // 记录鼠标点击位置相对于球体左上角的偏移
  startOffset.x = e.clientX - position.value.x
  startOffset.y = e.clientY - position.value.y
  
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

const onMouseMove = (e) => {
  if (!isDragging) return
  
  // 更新位置
  position.value.x = e.clientX - startOffset.x
  position.value.y = e.clientY - startOffset.y
}

const onMouseUp = (e) => {
  isDragging = false
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
  
  if (!isDragging) return
  
  // 增加边界约束
  let nextX = e.clientX - startOffset.x
  let nextY = e.clientY - startOffset.y
  
  // 限制在窗口内 (球宽约 64px)
  position.value.x = Math.max(0, Math.min(nextX, window.innerWidth - 64))
  position.value.y = Math.max(0, Math.min(nextY, window.innerHeight - 64))
}
// 拖拽相关逻辑----end

// 聊天相关逻辑----start


// 在 chatHistory 之前补充这些响应式变量
const userInput = ref('')
const isTyping = ref(false)
const chatBox = ref(null) // 用于自动滚动
const chatHistory = ref([
  { role: 'assistant', content: '新情报？还是...你想找点别的乐子？' }
])








// 1. 定义状态常量（放在顶层，方便复用）
const YELAN_STATE = {
  IDLE: 'idle',       // 挂机：对话框打开，但没在说话
  THINKING: 'thinking', // 思考：请求 API 中
  SPEAKING: 'speaking' // 说话：AI 刚刚回复完
};

// 2. 响应式状态变量
const currentStatus = ref(YELAN_STATE.IDLE);

// 3. 图片映射（确保图片放在 public/ 目录下）
const yelanImages = {
  [YELAN_STATE.IDLE]: '/yelan-idle.png',
  [YELAN_STATE.THINKING]: '/yelan-thinking.png',
  [YELAN_STATE.SPEAKING]: '/yelan-speaking.png'
};

// 4. 计算属性：决定当前渲染哪张图
const currentYelanAvatar = computed(() => yelanImages[currentStatus.value]);







































// --- 1. 核心 AI 请求函数 (发报机) ---
const triggerAIService = async (text) => {
  isTyping.value = true;
  currentStatus.value = YELAN_STATE.THINKING;

  const API_KEY = import.meta.env.VITE_SILICON_FLOW_KEY;
  const url = "https://api.siliconflow.cn/v1/chat/completions";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-ai/DeepSeek-V3",
        messages: [
          {
            role: "system",
            content: `你现在是《原神》中的夜兰。性格优雅慵懒，称呼玩家为“线人”。`
          },
          { role: "user", content: text }
        ]
      })
    });

    if (!response.ok) throw new Error('联络失败');

    const data = await response.json();
    const aiText = data.choices[0].message.content;

    // 调用打字机显示效果
    runTypewriter(aiText);

  } catch (error) {
    console.error("情报传输异常:", error);
    chatHistory.value.push({ role: 'assistant', content: `信号被截获。线人，换个频道。` });
    currentStatus.value = YELAN_STATE.IDLE;
  } finally {
    isTyping.value = false;
  }
};

// --- 2. 打字机效果逻辑 (显示器) ---
const runTypewriter = (aiText) => {
  currentStatus.value = YELAN_STATE.SPEAKING;
  const msgIndex = chatHistory.value.length;
  chatHistory.value.push({ role: 'assistant', content: '' });

  let i = 0;
  const timer = setInterval(() => {
    if (i < aiText.length) {
      chatHistory.value[msgIndex].content += aiText.charAt(i);
      i++;
      nextTick(() => {
        if (chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight;
      });
    } else {
      clearInterval(timer);
      // 播完后回归 IDLE
      setTimeout(() => {
        if (currentStatus.value === YELAN_STATE.SPEAKING) {
          currentStatus.value = YELAN_STATE.IDLE;
        }
      }, 3000);
    }
  }, 50);
};

// --- 3. UI 交互函数 ---
// 点击发送按钮触发
const sendMessage = async () => {
  if (!userInput.value.trim()) return;
  const userText = userInput.value;
  chatHistory.value.push({ role: 'user', content: userText });
  userInput.value = '';
  
  await triggerAIService(userText);
};

// 上传 Excel 触发
const { parseExcel } = useIntel();
const intelInput = ref(null); // 对应 template 中的 ref="intelInput"

const handleFileUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  chatHistory.value.push({ role: 'user', content: `[上传密文: ${file.name}]` });
  
  try {
    const json = await parseExcel(file); 
    const intelSnippet = JSON.stringify(json.slice(0, 10)); 
    const filePrompt = `线人传回了一份情报，内容如下：${intelSnippet}。请以特工身份分析异常。`;

    // 关键：现在 triggerAIService 已经定义在上面了
    await triggerAIService(filePrompt); 

  } catch (err) {
    console.error("解析失败:", err);
    chatHistory.value.push({ role: 'assistant', content: '啧，情报解析失败。' });
    currentStatus.value = YELAN_STATE.IDLE;
  } finally {
    e.target.value = ''; 
  }
};







</script>

<template>
    <div ref="agentRef" class="fixed z-[100] touch-none select-none"
        :style="{ left: position.x + 'px', top: position.y + 'px', transition: isDragging ? 'none' : 'all 0.5s cubic-bezier(0.18, 0.89, 0.32, 1.28)' }"
        @mousedown="onMouseDown">


 <div v-if="isChatOpen" class="absolute bottom-20 right-0 w-96 h-[550px] ... (你原有的样式)">

      <div class="absolute -left-36 bottom-10 w-48 h-96 pointer-events-none transition-all duration-500" :class="{
        'brightness-110 drop-shadow-[0_0_15px_rgba(56,189,248,0.6)] scale-105': currentStatus === 'speaking',
        'brightness-75 grayscale-[0.3] scale-95': currentStatus === 'thinking',
        'brightness-90 opacity-90': currentStatus === 'idle'
      }">

        <img :src="currentYelanAvatar" class="w-full h-full object-contain animate-float" />

        <div v-if="currentStatus === 'thinking'" class="absolute top-10 left-1/2 -translate-x-1/2">
          <div class="animate-ping w-4 h-4 bg-blue-400 rounded-full opacity-75"></div>
        </div>
      </div>

      <div class="flex flex-col h-full">
      </div>
    </div>

        <div @click="!isDragging && (isChatOpen = !isChatOpen)"
            class="relative w-16 h-16 rounded-full cursor-grab active:cursor-grabbing group">
            <div
                class="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-500 via-cyan-400 to-indigo-600 animate-spin-slow opacity-70 blur-[2px]">
            </div>

            <div class="absolute inset-[2px] rounded-full overflow-hidden border border-white/20 bg-slate-900 z-10">
                <img :src="avatarUrl"
                    class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            </div>

            <div class="absolute inset-0 rounded-full overflow-hidden pointer-events-none z-20">
                <div class="w-full h-[2px] bg-blue-400/30 absolute top-0 animate-scan"></div>
            </div>
        </div>

        <div v-if="!isChatOpen"
            class="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-800/90 backdrop-blur-md text-[10px] px-3 py-1.5 rounded-2xl border border-blue-500/30 text-blue-100 shadow-[0_0_10px_rgba(59,130,246,0.3)] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
            指令确认中...
        </div>

        <div v-if="isChatOpen"
            class="absolute bottom-20 right-0 w-85 h-[500px] bg-slate-900/95 backdrop-blur-2xl border border-blue-500/30 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">

            <div class="p-4 border-b border-white/10 flex items-center justify-between bg-blue-500/10">
                <div class="flex items-center space-x-2">
                    <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span class="text-xs font-mono text-blue-100 tracking-widest">ENCRYPTED CHANNEL: YELAN</span>
                </div>
                <button @click="isChatOpen = false" class="text-white/50 hover:text-white">✕</button>
            </div>

            <div class="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref="chatBox">
                <div v-for="(msg, index) in chatHistory" :key="index"
                    :class="['flex', msg.role === 'user' ? 'justify-end' : 'justify-start']">
                    <div :class="[
                        'max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed',
                        msg.role === 'user'
                            ? 'bg-blue-600/80 text-white rounded-tr-none'
                            : 'bg-white/5 border border-white/10 text-blue-50 rounded-tl-none shadow-inner'
                    ]">
                        {{ msg.content }}
                    </div>
                </div>
                <div v-if="isTyping" class="flex justify-start">
                    <div class="bg-white/5 p-3 rounded-2xl rounded-tl-none animate-pulse">
                        <span class="flex space-x-1">
                            <span class="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                            <span class="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                            <span class="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                        </span>
                    </div>
                </div>
            </div>

            <div class="p-4 bg-white/5 border-t border-white/10">
              <div class="relative flex items-center space-x-2">
    <button @click="$refs.intelInput.click()" class="text-blue-400/60 hover:text-blue-400 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
        </svg>
    </button>
    <input type="file" ref="intelInput" hidden accept=".xlsx, .xls" @change="handleFileUpload" />

    <input v-model="userInput" @keyup.enter="sendMessage" placeholder="输入加密指令..."
           class="flex-1 bg-slate-800/50 border border-blue-500/20 rounded-xl py-2 px-4 pr-10 text-sm focus:outline-none focus:border-blue-400 transition-all text-blue-100 placeholder:text-white/20" />
    </div>
            </div>
        </div>
    </div>
</template>


<style scoped>
@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes scan {
  0% { top: -10%; }
  100% { top: 110%; }
}

.animate-spin-slow {
  animation: spin-slow 4s linear infinite;
}

.animate-scan {
  animation: scan 2s linear infinite;
}

/* 呼吸灯特效 */
.group:hover {
  filter: drop-shadow(0 0 12px rgba(56, 189, 248, 0.8));
}

/* 自定义滚动条 */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(59, 130, 246, 0.2);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(59, 130, 246, 0.5);
}

/* 人物浮动的呼吸动画 */
@keyframes yelan-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.animate-float {
  animation: yelan-float 4s ease-in-out infinite;
}

/* 确保人物在对话框展开时有进入动画 */
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 500ms;
}








</style>