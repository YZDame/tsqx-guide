<script setup>
import Diagram from "./Diagram.vue";
import { ref, onMounted, onUnmounted, computed } from "vue";
import { withBase } from "vitepress";
import examples from "../.vitepress/examples.json";
import { invariantSource } from "./reflection.mjs";
const props = defineProps({ file: String });
const selected = ref(props.file || "reflection");
const editor = ref(null),
  source = ref(""),
  archive = ref(""),
  message = ref(""),
  result = ref(null);
const link = (ext) => withBase("/" + selected.value + "." + ext);
const live = computed(() =>
  selected.value === "reflection"
    ? invariantSource(source.value, archive.value)
    : source.value,
);
let worker, debounce, timeout, controller;
let pending = [];
function move(request) {
  if (worker) {
    // Coalesce absolute coordinates within a drag, never across targets.
    const last = pending.at(-1);
    if (last && last.id === request.id && last.label === request.label)
      pending.pop();
    pending.push(request);
    return;
  }
  run({ source: live.value, move: request });
}
function cancel() {
  pending = [];
  clearTimeout(debounce);
  clearTimeout(timeout);
  worker?.terminate();
  worker = null;
}
function preview() {
  cancel();
  result.value = null;
  message.value = "";
  if (!source.value.trim()) {
    message.value = "请输入 TSQX 源码。";
    return;
  }
  if (source.value.length > 24000 || source.value.split("\n").length > 500) {
    message.value = "预览限 24,000 个字符、500 行。";
    return;
  }
  debounce = setTimeout(() => run({ source: live.value }), 160);
}
function run(request) {
  const fail = () => {
    cancel();
    message.value = "预览超时或加载失败，请缩短代码，或查看手册原图。";
  };
  try {
    const current = new Worker(withBase("/preview.js?v=2"));
    worker = current;
    timeout = setTimeout(fail, 4000);
    current.onerror = () => {
      if (worker === current) fail();
    };
    current.onmessage = ({ data }) => {
      if (worker === current) {
        const next = pending;
        cancel();
        if (!request.move) result.value = data;
        else if (data.svg) {
          source.value = data.change.source;
          result.value = data;
          message.value = data.change.switched ? "交点分支已切换。" : "";
        } else
          message.value = "移动未应用，构造退化或不支持此位置。" + data.error;
        pending = next;
        if (pending.length) move(pending.shift());
      }
    };
    current.postMessage(request);
  } catch {
    fail();
  }
}
async function load() {
  controller?.abort();
  cancel();
  archive.value = source.value = "";
  result.value = null;
  message.value = "正在读取示例…";
  const request = new AbortController();
  controller = request;
  try {
    const res = await fetch(link("tsqx"), { signal: request.signal });
    if (!res.ok) throw Error();
    const data = await res.text();
    if (controller !== request) return;
    archive.value = data;
    reset();
  } catch {
    if (controller === request)
      message.value = "读取失败。请查看手册原图或重试。";
  }
}
function reset() {
  source.value = archive.value;
  preview();
}
function edit(e) {
  source.value = e.target.value;
  if (selected.value === "reflection" && source.value !== archive.value)
    source.value = live.value;
  preview();
}
function locate(line) {
  const pos = source.value
    .split("\n")
    .slice(0, line - 1)
    .reduce((n, s) => n + s.length + 1, 0);
  const el = editor.value;
  el.focus();
  el.setSelectionRange(pos, pos + source.value.split("\n")[line - 1].length);
  el.scrollTop = Math.max(0, line - 4) * 24;
}
async function copy() {
  try {
    await navigator.clipboard.writeText(source.value);
    message.value = "已复制源码。";
  } catch {
    editor.value.select();
    message.value = "已选中源码，请手动复制。";
  }
}
function download(ext, text) {
  const anchor = document.createElement("a");
  anchor.download = selected.value + "." + ext;
  anchor.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 3000);
}
onMounted(() => {
  const query = new URLSearchParams(location.search).get("example");
  if (!props.file && examples.some((x) => x.file === query))
    selected.value = query;
  load();
});
onUnmounted(() => {
  controller?.abort();
  controller = null;
  cancel();
});
</script>
<template>
  <div class="play">
    <div class="tools">
      <select
        v-if="!file"
        v-model="selected"
        aria-label="选择例题"
        @change="load"
      >
        <option v-for="x in examples" :key="x.file" :value="x.file">
          {{ x.title }}
        </option>
      </select>
      <button @click="reset" :disabled="!archive">重置</button
      ><button @click="copy">复制</button>
      <button :disabled="!source" @click="download('tsqx', source)">
        下载 .tsqx
      </button>
      <button :disabled="!result?.asy" @click="download('asy', result.asy)">
        下载 .asy
      </button>
    </div>
    <small v-if="selected === 'reflection'"
      >试把 A 改为 (1, 2)。预览与 .asy
      使用对称及等距断言，首次编辑会替换四条原断言。重置恢复归档原文。</small
    >
    <div class="panels">
      <textarea
        ref="editor"
        :disabled="!archive"
        aria-label="TSQX 源码"
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
        :value="source"
        @input="edit"
        wrap="off"
      ></textarea>
      <Diagram v-if="result?.svg" :svg="result.svg" @move="move" />
      <div v-else class="canvas">
        {{ result?.error ? "当前源码无法预览" : message || "正在计算…" }}
      </div>
    </div>
    <div role="status" class="feedback">
      {{ message }}
      <template v-if="result?.error"
        ><button v-if="result.line" @click="locate(result.line)">
          第 {{ result.line }} 行
        </button>
        {{ result.error }} 请查看原图或用本地 Asymptote 复核。</template
      >
      <template v-else-if="result?.svg"
        >SVG 快速预览 · {{ result.checks }} 项数值检查通过 ·
        非正式排印</template
      >
    </div>
    <details v-if="result?.warnings?.length">
      <summary>{{ result.warnings.length }} 条提示</summary>
      <div v-for="w in result.warnings">
        <button v-if="w.line" @click="locate(w.line)">第 {{ w.line }} 行</button
        >{{ w.message }}
      </div>
    </details>
    <details v-if="result?.svg">
      <summary>查看点坐标</summary>
      <span v-for="(p, k) in result.points" :key="k"
        >{{ k }} = ({{ +p.x.toFixed(4) }}, {{ +p.y.toFixed(4) }})　</span
      >
    </details>
    <div class="tools">
      <a :href="link('svg')" target="_blank">手册原图 SVG</a
      ><a :href="withBase('/manual.pdf')" target="_blank">完整 PDF</a
      ><a :href="link('tsqx')" download>归档源码</a
      ><button v-if="!archive" @click="load">重试</button>
    </div>
  </div>
</template>
<style scoped>
.play {
  margin: 20px 0;
  text-align: left;
  font-size: 14px;
  line-height: 1.7;
}
.tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}
button,
select {
  border: 1px solid var(--vp-c-divider);
  padding: 6px 10px;
  border-radius: 6px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  cursor: pointer;
  max-width: 100%;
  min-height: 40px;
}
button:hover {
  background: var(--vp-c-brand-soft);
}
button:disabled {
  opacity: 0.45;
}
.panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 10px 0;
}
.canvas,
textarea {
  width: 100%;
  height: 345px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: 10px;
}
.canvas {
  display: grid;
  place-items: center;
  background: white;
  color: #253646;
}

textarea {
  resize: vertical;
  font: 14px/24px var(--vp-font-family-mono);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}
.play :focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.feedback {
  color: var(--vp-c-brand-1);
}
summary {
  cursor: pointer;
}
@media (max-width: 760px) {
  .panels {
    grid-template-columns: minmax(0, 1fr);
  }
  textarea {
    height: 190px;
    font-size: 16px;
  }
  .canvas {
    height: 245px;
  }
}
</style>
