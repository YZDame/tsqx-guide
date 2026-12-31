<script setup>
import { computed, ref } from "vue";
const props = defineProps(["svg", "en"]);
const emit = defineEmits(["move"]);
const labels = ref(false);
const frame = ref();
const graph = computed(() => {
  // Only read geometry metadata. The graphic itself stays in an isolated image.
  const root = new DOMParser().parseFromString(
    props.svg,
    "image/svg+xml",
  ).documentElement;
  const [, , width, height] = root
    .getAttribute("viewBox")
    .split(" ")
    .map(Number);
  const handles = [];
  for (const node of root.querySelectorAll('[data-tsqx-editable="true"]')) {
    const d = node.dataset;
    const label = d.tsqxKind === "label";
    if (
      !d.tsqxTargetId ||
      (!label &&
        !(d.tsqxKind === "dot" && ["coords", "dir"].includes(d.tsqxFreeKind)))
    )
      continue;
    const circle = node.querySelector("circle");
    const x = label ? +d.tsqxLabelX : Number(circle?.getAttribute("cx"));
    const y = label ? +d.tsqxLabelY : Number(circle?.getAttribute("cy"));
    if (!Number.isFinite(x + y)) continue;
    handles.push({
      x,
      y,
      label,
      id: d.tsqxTargetId,
      name: d.tsqxPointName,
      key: d.tsqxId,
      originX: label ? x - d.tsqxAnchorX : +d.tsqxWorldX,
      originY: label ? d.tsqxAnchorY - y : +d.tsqxWorldY,
      offset: +d.tsqxOffsetPt,
      scale: label ? 1 : +root.dataset.tsqxScale,
    });
  }
  return { width, height, handles };
});
const visible = computed(() =>
  graph.value.handles.filter((h) => h.label === labels.value),
);
let drag;
function start(e, h) {
  if (!e.isPrimary || e.button !== 0) return;
  e.currentTarget.setPointerCapture(e.pointerId);
  drag = {
    pointer: e.pointerId,
    h,
    x: e.clientX,
    y: e.clientY,

    ratio: graph.value.width / frame.value.getBoundingClientRect().width,
  };
}
function move(h, dx, dy) {
  emit("move", {
    id: h.id,
    label: h.label,
    offset: h.offset,
    x: h.originX + dx / h.scale,
    y: h.originY - dy / h.scale,
  });
}
function update(e) {
  if (drag?.pointer !== e.pointerId) return;
  const { h, x, y, ratio } = drag;
  move(h, (e.clientX - x) * ratio, (e.clientY - y) * ratio);
}
function key(e, h) {
  const delta = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[e.key];
  if (!delta) return;
  e.preventDefault();
  const step = e.shiftKey ? 10 : 3;
  move(h, delta[0] * step, delta[1] * step);
}
</script>
<template>
  <div class="diagram">
    <div class="mode">
      <button :aria-pressed="labels" @click="labels = !labels">
        <i aria-hidden="true" class="ico move" />
        {{
          en
            ? labels
              ? "Move points"
              : "Move labels"
            : labels
              ? "改拖自由点"
              : "改拖标签"
        }}
      </button>
      <span>{{
        en
          ? visible.length
            ? "Drag or use arrow keys"
            : "No draggable targets"
          : visible.length
            ? (labels ? "标签" : "自由点") + " · 拖动或用方向键"
            : "无可拖动目标"
      }}</span>
    </div>
    <div class="canvas">
      <div
        ref="frame"
        class="frame"
        :style="{
          aspectRatio: graph.width + '/' + graph.height,
          width:
            'min(100%, calc(' + graph.width / graph.height + ' * var(--plot)))',
        }"
      >
        <img
          :alt="en ? 'SVG preview' : '当前源码的 SVG 快速预览'"
          draggable="false"
          :src="'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)"
        />
        <button
          v-for="h in visible"
          :key="h.key"
          class="handle"
          :aria-label="
            (en
              ? labels
                ? 'Label '
                : 'Free point '
              : labels
                ? '标签 '
                : '自由点 ') + h.name
          "
          :style="{
            left: (h.x / graph.width) * 100 + '%',
            top: (h.y / graph.height) * 100 + '%',
          }"
          @pointerdown="start($event, h)"
          @pointermove="update"
          @lostpointercapture="drag = null"
          @keydown="key($event, h)"
        ></button>
      </div>
    </div>
  </div>
</template>
<style scoped>
.diagram {
  display: flex;
  flex-direction: column-reverse;
  flex: 1;
}
.mode {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  padding: 7px 14px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.mode button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px;
  color: var(--vp-c-brand-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.canvas {
  display: grid;
  justify-items: center;
  background: var(--paper);
  align-items: center;
  flex: 1;
  padding: 18px;
  border-radius: 0;
  border-inline: none !important;
  border: 1px solid var(--vp-c-divider);
}
.frame {
  position: relative;
}
.frame img {
  position: absolute;
  width: 100%;
  height: 100%;
  user-select: none;
}
.handle {
  position: absolute;
  transform: translate(-50%, -50%);
  touch-action: none;
  width: 32px;
  height: 32px;
  cursor: grab;
  border-radius: 50%;
}
.handle::before {
  content: "";
  position: absolute;
  inset: 6px;
  border: 1.5px solid var(--ring, #0072b2);
  background: #0072b21a;
  border-radius: 50%;
}
.handle:focus-visible,
.handle:active {
  outline: 2px solid #d55e00;
  z-index: 1;
}
</style>
