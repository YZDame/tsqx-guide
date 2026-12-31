<script setup>
import { ref } from "vue";
const open = ref(false);
import { withBase } from "vitepress";
defineProps({
  file: { type: String, required: true },
  title: { type: String, required: true },
});
</script>
<template>
  <figure
    class="tsqx-example"
    :data-source="withBase('/' + file + '.tsqx')"
    :data-mode="open ? 'interactive' : 'static'"
  >
    <slot :source="withBase('/' + file + '.tsqx')">
      <img v-show="!open" :src="withBase('/' + file + '.svg')" :alt="title" />
      <figcaption>
        <button
          v-if="!file.startsWith('fig8')"
          :aria-expanded="open"
          @click="open = !open"
        >
          {{ open ? "返回原图" : "运行示例" }}
        </button>
        <span v-else>自定义 Asymptote 函数仅支持静态图</span> ·
        <a :href="withBase('/playground.html?example=' + file)">在线编辑</a> ·
        <a :href="withBase('/' + file + '.tsqx')" download
          >下载 {{ file }}.tsqx</a
        >
      </figcaption>
    </slot>
    <Playground v-if="open" :key="file" :file="file" />
  </figure>
</template>
<style scoped>
button {
  color: var(--vp-c-brand-1);
  min-height: 44px;
  text-decoration: underline;
}
</style>
