<template>
  <v-menu
    v-if="topic"
    v-model="open"
    open-on-hover
    open-on-click
    :close-on-content-click="false"
    :open-delay="120"
    :close-delay="250"
    location="end"
    :offset="8"
    :max-width="440"
  >
    <template #activator="{ props: activator }">
      <button
        type="button"
        class="info-tip"
        v-bind="activator"
        :aria-haspopup="null"
        :aria-label="`About ${topic.title}`"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="icon" /></svg>
      </button>
    </template>
    <div class="info-tip__panel" role="note" :aria-label="topic.title">
      <div class="info-tip__title">{{ topic.title }}</div>
      <p v-for="(text, i) in topic.body || []" :key="`p${i}`" class="info-tip__text">{{ text }}</p>
      <template v-for="section in topic.sections || []" :key="section.heading">
        <div class="info-tip__heading">{{ section.heading }}</div>
        <ul class="info-tip__list">
          <li v-for="(item, i) in section.items" :key="i">{{ item }}</li>
        </ul>
      </template>
    </div>
  </v-menu>
</template>

<script>
import { mdiInformationOutline } from "@mdi/js";

/**
 * A small (i) beside a title that explains what the chart or table under it
 * shows, how to read it, and what to look for.
 *
 * It opens beside the (i), so it never covers the title it explains, on
 * hover like a tooltip, and on a click or tap (or Enter or Space
 * from the keyboard) for touch screens and keyboard users; it stays open
 * while the pointer is over it, so the text can be read and selected, and
 * Esc or a click elsewhere closes it.
 *
 * `topic` is { title, body: [paragraphs], sections: [{ heading, items }] };
 * see data/dashboardHelp.js.
 */
export default {
  name: "InfoTip",
  props: {
    topic: { type: Object, default: null },
  },
  data() {
    return { open: false, icon: mdiInformationOutline };
  },
};
</script>

<style scoped>
.info-tip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-left: 4px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: rgb(var(--v-theme-primary));
  vertical-align: middle;
  cursor: help;
  flex: 0 0 auto;
}
.info-tip:hover,
.info-tip[aria-expanded="true"] {
  background: rgba(var(--v-theme-primary), 0.12);
}
.info-tip:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 1px;
}
.info-tip svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}
.info-tip__panel {
  max-height: min(70vh, 560px);
  overflow-y: auto;
  padding: 12px 14px;
  border-radius: 8px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.18), 0 1px 3px rgba(15, 23, 42, 0.12);
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  font-size: 0.82rem;
  line-height: 1.45;
  text-align: left;
}
.info-tip__title {
  font-size: 0.92rem;
  font-weight: 700;
  margin-bottom: 4px;
}
.info-tip__text {
  margin: 0 0 6px;
}
.info-tip__heading {
  margin: 8px 0 2px;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.7);
}
.info-tip__list {
  margin: 0;
  padding-left: 18px;
}
.info-tip__list li + li {
  margin-top: 3px;
}
</style>
