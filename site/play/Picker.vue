<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from "vue";
const props = defineProps(["modelValue", "items", "label", "icon"]);
const emit = defineEmits(["update:modelValue", "change"]);
const active = computed(() =>
  props.items.findIndex((x) => x.value === props.modelValue),
);
const root = ref(),
  trigger = ref(),
  list = ref(),
  opened = ref(false);
function close() {
  opened.value = false;
  trigger.value.focus({ preventScroll: true });
}
function outside(e) {
  if (!root.value.contains(e.target)) opened.value = false;
}
onMounted(() => document.addEventListener("pointerdown", outside));
onUnmounted(() => document.removeEventListener("pointerdown", outside));
function focus(i) {
  list.value.children[(i + props.items.length) % props.items.length].focus();
}
async function open() {
  opened.value = true;
  await nextTick();
  if (!list.value) return;
  const box = trigger.value.getBoundingClientRect();
  const menu = list.value;
  menu.style.left =
    Math.min(0, innerWidth - 12 - box.left - menu.offsetWidth) + "px";
  const above =
    box.top > innerHeight - box.bottom &&
    innerHeight - box.bottom < menu.offsetHeight + 12;
  menu.style.maxHeight =
    Math.max(90, (above ? box.top : innerHeight - box.bottom) - 24) + "px";
  if (above) {
    menu.style.top = "auto";
    menu.style.bottom = "calc(100% + 5px)";
  }
  focus(active.value);
}
function choose(value) {
  close();
  if (value === props.modelValue) return;
  emit("update:modelValue", value);
  emit("change");
}
</script>
<template>
  <div
    ref="root"
    class="picker"
    @focusout="
      (e) => {
        if (e.relatedTarget) outside({ target: e.relatedTarget });
      }
    "
    @keydown.esc.stop.prevent="close"
  >
    <button
      ref="trigger"
      class="trigger"
      aria-haspopup="listbox"
      :aria-label="label + ' · ' + items[active].text"
      :aria-expanded="opened"
      @click="opened ? close() : open()"
      @keydown.down.prevent="open"
      @keydown.up.prevent="open"
    >
      <i aria-hidden="true" :class="'ico ' + icon" /><span>{{
        items[active].text
      }}</span
      ><i class="vpi-chevron-down" aria-hidden="true" />
    </button>
    <div
      v-if="opened"
      ref="list"
      role="listbox"
      :aria-label="label"
      class="options"
    >
      <button
        v-for="(item, i) of items"
        :key="item.value"
        role="option"
        :aria-selected="active === i"
        tabindex="-1"
        @click="choose(item.value)"
        @keydown.down.prevent="focus(i + 1)"
        @keydown.up.prevent="focus(i - 1)"
        @keydown.home.prevent="focus(0)"
        @keydown.end.prevent="focus(items.length - 1)"
      >
        <i aria-hidden="true" class="ico check" />{{ item.text }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.picker {
  position: relative;
  min-width: 0;
  max-width: 100%;
}
button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  font: inherit;
  font-size: 13px;
  line-height: 1.5;
  min-height: 34px;
  cursor: pointer;
}
.trigger {
  max-width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  background: var(--vp-c-bg);
}
.trigger span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.trigger:hover,
.trigger[aria-expanded="true"] {
  border-color: var(--vp-c-brand-1);
}
.trigger[aria-expanded="true"] .vpi-chevron-down {
  transform: rotate(-90deg);
}
.options {
  position: absolute;
  top: calc(100% + 5px);
  z-index: 25;
  min-width: 100%;
  width: max-content;
  max-width: min(300px, calc(100vw - 32px));
  padding: 6px;
  background: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-3);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: auto;
  overscroll-behavior: contain;
}
.options button {
  width: 100%;
  text-align: left;
  border-radius: 5px;
}
.options button:hover,
.options button:focus {
  background: var(--vp-c-default-soft);
}
.options button[aria-selected="true"] {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}
.options button[aria-selected="false"] i {
  visibility: hidden;
}
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}
@media (max-width: 600px) {
  button {
    min-height: 40px;
    gap: 5px;
    padding: 6px 8px;
  }
}
</style>
