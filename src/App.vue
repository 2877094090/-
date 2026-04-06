<template>
 <div class="min-h-screen bg-slate-900 text-white p-4">
    <ProfileHeader :user="userInfo" />
   <TransitionGroup name="list" tag="div" class="max-w-md mx-auto columns-2 gap-2">
      <PostCard v-for="(item, index) in posts" :key="item.id" :post="item" @like="handleLike"
        :style="{ transitionDelay: `${index * 100}ms` }" />
    </TransitionGroup>

    <FloatingAgent />
  </div>
</template>



<script setup>
import { ref ,watch,  onMounted} from 'vue'
import PostCard from './components/PostCard.vue'
import ProfileHeader from './components/ProfileHeader.vue'
import FloatingAgent from './components/FloatingAgent.vue'

// 个人信息数据
const userInfo = ref({
  name: '夜兰',
  bio: '幽客一名，只是暂借。真相，往往在阴影中浮现。',
  stats: {
    '关注': 1200,
    '粉丝': 880000,
    '获赞与收藏': 2100000
  }
})

//  初始化数据：优先尝试从本地获取
const savedPosts = localStorage.getItem('yelan_posts');
const posts = ref(savedPosts ? JSON.parse(savedPosts) : [
  { id: 1, title: '情报：层岩巨渊异常点', content: '点数暗示有不速之客...', likes: 12000, isLiked: false, type: 'mission' },
  { id: 2, title: '下午茶：岩上茶室', content: '这杯茶味道不错。', likes: 8500, isLiked: false, type: 'life' },
  { id: 3, title: '绝密：北斗的酒单', content: '帮那位大姐头跑腿，总能换到一些有趣的消息。', likes: '2300', type: 'mission', isliked: false },
  { id: 4, title: '禁忌：欢乐时光', content: '野外的璃月小屋，适合与老公共度时光。', likes: '9000', type: 'life', isliked: false }
])

// 2. 核心：监听 posts 的变化，只要有人点赞，就自动保存到本地
watch(posts, (newVal) => {
  localStorage.setItem('yelan_posts', JSON.stringify(newVal));
}, { deep: true }); // deep: true 必须加，否则监听不到数组内部对象属性的变化



const handleLike = (id) => {
  const post = posts.value.find(p => p.id === id)
  if (post) {
    post.isLiked = !post.isLiked
    post.isLiked ? post.likes++ : post.likes--
  }
}


</script>




<style>
/* 2. 定义进入前的状态：透明且向下偏移 20 像素 */
.list-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.9);
}

/* 3. 定义进入过程中的动画曲线 */
.list-enter-active {
  transition: all 0.6s cubic-bezier(0.25, 1, 0.5, 1);
}

/* 4. 定义进入后的状态（默认状态） */
.list-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* 顺便处理一下删除时的动画（如果有的话） */
.list-leave-active {
  position: absolute;
  transition: all 0.3s ease;
}
.list-leave-to {
  opacity: 0;
  transform: scale(0.5);
}
</style>