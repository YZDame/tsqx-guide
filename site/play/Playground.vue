<script setup>
import { highlight } from "./highlight.js";
import { watch, nextTick } from "vue";
import Picker from "./Picker.vue";
import Diagram from "./Diagram.vue";
import { ref, onMounted, onUnmounted, computed } from "vue";
import { canvasSvg, png } from "./canvas.js";
import { withBase, useData } from "vitepress";
import examples from "../.vitepress/examples.json";
import { invariantSource } from "./reflection.mjs";
const props = defineProps({ file: String });
const { lang } = useData();
const en = computed(() => lang.value === "en");
const t = (zh, english) => (en.value ? english : zh);
const theme = ref("okabe-ito"),
  dark = ref(false),
  gutter = ref();
const selected = ref(props.file || "fig4_ninepoint");
const choices = computed(() =>
  examples.map((x) => ({ value: x.file, text: en.value ? x.en : x.title })),
);
const palettes = Object.entries({
  "okabe-ito": "Okabe–Ito",
  latte: "Latte",
  "tol-muted": "Tol Muted",
  matlab: "MATLAB",
  flexoki: "Flexoki",
  print: "Print",
}).map(([value, text]) => ({ value, text }));
const art = computed(() => canvasSvg(result.value?.svg, dark.value));
async function exportPng() {
  try {
    const name = selected.value;
    download("png", await png(art.value), name);
  } catch {
    message.value = t("PNG 导出失败", "PNG export failed");
  }
}
const mirror = ref();
const colored = computed(() =>
  source.value.length <= 24000 ? highlight(source.value) : [],
);
function sync() {
  if (!gutter.value) return;
  const { scrollTop, scrollLeft } = editor.value;
  gutter.value.scrollTop = scrollTop;
  mirror.value.style.transform =
    "translate(" + -scrollLeft + "px," + -scrollTop + "px)";
}

const editor = ref(null),
  source = ref(""),
  archive = ref(""),
  message = ref(""),
  result = ref(null);
watch(source, () => nextTick(sync));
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
    message.value = t("请输入 TSQX 源码。", "Enter TSQX source.");
    return;
  }
  if (source.value.length > 24000 || source.value.split("\n").length > 500) {
    message.value = t(
      "预览限 24,000 个字符、500 行。",
      "Limit: 24,000 characters and 500 lines.",
    );
    return;
  }
  debounce = setTimeout(() => run({ source: live.value }), 160);
}
function run(request) {
  const fail = () => {
    cancel();
    message.value = t(
      "预览超时或加载失败，请缩短代码，或查看手册原图。",
      "Preview unavailable. Shorten the source or use the original.",
    );
  };
  try {
    const current = new Worker(withBase("/preview.js?v=3"));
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
          message.value = data.change.switched
            ? t("交点分支已切换。", "Intersection branch changed.")
            : "";
        } else
          message.value =
            t(
              "移动未应用，构造退化或不支持此位置。",
              "Move rejected. Degenerate or unsupported position. ",
            ) + data.error;
        pending = next;
        if (pending.length) move(pending.shift());
      }
    };
    current.postMessage({ ...request, theme: theme.value, en: en.value });
  } catch {
    fail();
  }
}
async function load() {
  controller?.abort();
  cancel();
  archive.value = source.value = "";
  result.value = null;
  message.value = t("正在读取示例…", "Loading…");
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
      message.value = t(
        "读取失败。请查看手册原图或重试。",
        "Load failed. Retry or view the original.",
      );
  }
}
function reset() {
  source.value = archive.value;
  preview();
}
function edit(e) {
  const cursor = e.target.selectionStart;
  source.value = e.target.value;
  if (selected.value === "reflection" && source.value !== archive.value) {
    source.value = live.value;
    nextTick(() => {
      editor.value?.setSelectionRange(cursor, cursor);
    });
  }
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
    message.value = t("已复制源码。", "Copied.");
  } catch {
    editor.value.select();
    message.value = t(
      "已选中源码，请手动复制。",
      "Source selected. Copy it manually.",
    );
  }
}
function download(ext, text, name = selected.value) {
  const anchor = document.createElement("a");
  anchor.download = name + "." + ext;
  anchor.href = URL.createObjectURL(
    text instanceof Blob
      ? text
      : new Blob([text], {
          type:
            ext === "svg"
              ? "image/svg+xml;charset=utf-8"
              : "text/plain;charset=utf-8",
        }),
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
  <div class="play" :class="{ studio: !file, embedded: file, night: dark }">
    <header v-if="!file" class="bar">
      <h1>{{ t("在线作图", "Playground") }}</h1>
      <Picker
        icon="files"
        v-model="selected"
        :label="t('选择例题', 'Example')"
        :items="choices"
        @change="load"
      />
    </header>
    <div class="panels">
      <section class="panel code">
        <div class="bar">
          <strong><i aria-hidden="true" class="ico code-xml" /> TSQX</strong>
          <button :disabled="!archive" @click="reset">
            <i aria-hidden="true" class="ico rotate-ccw" />{{
              t("重置", "Reset")
            }}
          </button>
          <button @click="copy">
            <i aria-hidden="true" class="ico copy" />{{ t("复制", "Copy") }}
          </button>
        </div>
        <div class="input">
          <div ref="gutter" aria-hidden="true">
            {{
              source
                .split("\n")
                .slice(0, 3000)
                .map((_, i) => i + 1)
                .join("\n")
            }}
          </div>
          <aside aria-hidden="true">
            <code ref="mirror"
              ><span
                v-for="([word, kind], i) in colored"
                :key="i"
                :class="'tok' + kind"
                >{{ word }}</span
              ></code
            >
          </aside>
          <textarea
            :class="{ colored: colored.length }"
            ref="editor"
            :disabled="!archive"
            :aria-label="t('TSQX 源码', 'TSQX source')"
            autocapitalize="off"
            autocomplete="off"
            spellcheck="false"
            :value="source"
            @input="edit"
            @scroll="sync"
            wrap="off"
          ></textarea>
        </div>
        <div class="bar files">
          <button :disabled="!source" @click="download('tsqx', source)">
            <i aria-hidden="true" class="ico download" />{{
              t("下载", "Download")
            }}
            .tsqx
          </button>
          <button :disabled="!result?.asy" @click="download('asy', result.asy)">
            <i aria-hidden="true" class="ico download" />{{
              t("下载", "Download")
            }}
            .asy
          </button>
        </div>
      </section>
      <section class="panel preview">
        <div class="bar">
          <strong
            ><i aria-hidden="true" class="ico eye" />{{
              t("预览", "Preview")
            }}</strong
          >
          <Picker
            icon="palette"
            v-model="theme"
            :label="t('配色主题', 'Palette')"
            :items="palettes"
            @change="preview"
          />
          <button
            class="light"
            :aria-pressed="dark"
            :aria-label="t('深色画布', 'Dark canvas')"
            :title="t('切换画布明暗', 'Toggle canvas background')"
            @click="dark = !dark"
          >
            <i aria-hidden="true" :class="dark ? 'vpi-moon' : 'vpi-sun'" />
            {{ dark ? t("深色", "Dark") : t("浅色", "Light") }}
          </button>
        </div>
        <Diagram v-if="art" :svg="art" :en="en" @move="move" />
        <div v-else class="empty">
          {{
            result?.error
              ? t("无法预览", "Preview unavailable")
              : message || t("计算中…", "Rendering…")
          }}
        </div>
        <div class="bar files">
          <span>{{ t("导出", "Export") }}</span>
          <button :disabled="!art" @click="download('svg', art)">
            <i aria-hidden="true" class="ico download" />SVG
          </button>
          <button class="primary" :disabled="!art" @click="exportPng">
            <i aria-hidden="true" class="ico download" />PNG
          </button>
        </div>
      </section>
    </div>
    <div v-if="message || result?.error" class="feedback" role="status">
      {{ message }}
      <template v-if="result?.error"
        ><button v-if="result.line" @click="locate(result.line)">
          {{ t("行", "Line") }} {{ result.line }}
        </button>
        {{ result.error }}
        {{
          t(
            "请查看原图或用本地 Asymptote 复核。",
            "View the original or compile with Asymptote locally.",
          )
        }}</template
      >
      <button v-if="!archive" @click="load">{{ t("重试", "Retry") }}</button>
    </div>
    <footer>
      <a :href="link('svg')" target="_blank">{{
        t("手册原图 SVG", "Original SVG")
      }}</a>
      <a :href="withBase(t('/manual.pdf', '/manual-en.pdf'))" target="_blank">{{
        t("完整 PDF", "Book PDF")
      }}</a>
      <a :href="link('tsqx')" download>{{
        t("归档源码", "Original source")
      }}</a>
      <a :href="withBase('/compiler-license.txt')">{{
        t("核心许可", "Core license")
      }}</a>
    </footer>
    <small v-if="selected === 'reflection'">{{
      t(
        "首次编辑会将固定断言改为对称与等距检查，重置恢复原文。",
        "Editing replaces fixed assertions with symmetry and distance checks. Reset restores the original.",
      )
    }}</small>
    <details v-if="result?.warnings?.length">
      <summary>
        {{ result.warnings.length }} {{ t("条提示", "warnings") }}
      </summary>
      <div v-for="w in result.warnings">
        <button v-if="w.line" @click="locate(w.line)">
          {{ t("行", "Line") }} {{ w.line }}</button
        >{{ w.message }}
      </div>
    </details>
  </div>
</template>
<style scoped>
.play {
  --plot: 265px;
  --paper: white;
  text-align: left;
  font-size: 14px;
  line-height: 1.6;
  margin: 18px auto;
  color: var(--vp-c-text-1);
}
.studio {
  --plot: clamp(310px, calc(100dvh - 410px), 850px);
  max-width: 1680px;
  padding: 0 clamp(12px, 3vw, 56px) 26px;
}
.night {
  --paper: #1b1b1f;
  --ring: #72caff;
}
.bar,
footer,
.feedback {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
header.bar {
  margin: 20px 0;
  gap: 18px;
}
h1 {
  font-weight: 650;
  font-size: 23px;
  letter-spacing: -0.6px;
}
.panels {
  display: grid;
  grid-template-columns: minmax(0, 46fr) minmax(0, 54fr);
  gap: 16px;
}
.panel {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  overflow: hidden;
  box-shadow: 0 3px 10px #14294a07;
}
.panel .bar {
  padding: 9px 14px;
  background: var(--vp-c-bg-soft);
  min-height: 56px;
}
strong {
  margin-right: auto;
  font-weight: 600;
}

button {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  border-radius: 7px;
  padding: 5px 11px;
  max-width: 100%;
  min-height: 34px;
  cursor: pointer;
}

button:hover {
  border-color: var(--vp-c-brand-1);
}
.primary {
  background: #006595;
  color: white;
}
button:disabled {
  opacity: 0.45;
  cursor: default;
}
.input {
  position: relative;
  flex: 1;
  min-height: 310px;
  border-block: 1px solid var(--vp-c-divider);
}
textarea,
.input code,
.input div {
  position: absolute;
  inset: 0;
  padding: 16px 12px;
  white-space: pre;
  font: 14px/24px var(--vp-font-family-mono);
  tab-size: 2;
}
.input div {
  overflow: hidden;
  width: 48px;
  text-align: right;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-soft);
  user-select: none;
  padding-bottom: 50px;
}
.input aside {
  position: absolute;
  inset: 0 0 0 48px;
  overflow: hidden;
  pointer-events: none;
}
.input code {
  display: block;
  min-width: max-content;
  height: max-content;
  background: transparent;
  color: var(--vp-c-text-1);
  border-radius: 0;
}
.input .tok1 {
  color: var(--vp-c-text-2);
}
.tok2,
.tok4 {
  color: var(--vp-c-green-1);
}
.tok3 {
  color: var(--vp-c-purple-1);
}
.tok5 {
  color: var(--vp-c-brand-1);
}
textarea.colored {
  color: transparent;
  caret-color: var(--vp-c-text-1);
  background: transparent;
}
textarea::selection {
  background: #419de254;
}
@media (forced-colors: active) {
  .input aside {
    display: none;
  }
  textarea.colored {
    color: CanvasText;
  }
}
textarea {
  width: calc(100% - 48px);
  height: 100%;
  left: 48px;
  resize: none;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
}
.empty {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 24px;
  color: var(--vp-c-text-2);
}
.files {
  justify-content: flex-end;
  color: var(--vp-c-text-2);
}
.feedback {
  margin: 14px 0 6px;
  overflow-wrap: anywhere;
  color: var(--vp-c-text-2);
}

footer {
  margin-top: 14px;
  gap: 16px;
  margin-bottom: 8px;
}
footer a {
  color: var(--vp-c-brand-1);
  font-size: 13px;
}
summary {
  cursor: pointer;
  color: var(--vp-c-text-2);
}
.play :focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}
.embedded .panels {
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}
.embedded .input {
  min-height: 190px;
}
@media (max-width: 800px) {
  .panels {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
  .input {
    min-height: clamp(160px, 24dvh, 280px);
  }
  textarea,
  .input code,
  .input div {
    font-size: 16px;
  }
  .studio {
    --plot: 270px;
    margin: 10px auto;
  }
  header.bar {
    gap: 8px;
    margin: 10px 0;
  }
  h1 {
    font-size: 18px;
  }
  .panel .bar {
    padding: 6px 8px;
    gap: 5px;
    min-height: 46px;
  }
  button {
    padding: 5px 7px;
  }
}
.preview {
  overflow: visible;
}
.preview .bar:first-child {
  border-radius: 13px 13px 0 0;
}
.preview .files {
  border-radius: 0 0 13px 13px;
}
.bar button,
.bar strong {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}
.bar strong i {
  color: var(--vp-c-brand-1);
}
@media (max-width: 480px) {
  .panel .bar {
    padding-inline: 6px;
  }
  .bar button,
  .bar strong {
    gap: 4px;
  }
}
</style>
