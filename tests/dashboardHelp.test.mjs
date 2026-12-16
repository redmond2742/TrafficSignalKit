import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SIGNAL_DASHBOARD_HELP, TSP_DASHBOARD_HELP } from '../src/data/dashboardHelp.js';

const view = (name) => fs.readFileSync(new URL(`../src/views/${name}`, import.meta.url), 'utf8');
/** The topics a view's template points its info tips at: help.<name>. */
const topicsUsed = (src) => new Set([...src.matchAll(/<InfoTip :topic="help\.(\w+)"/g)].map((m) => m[1]));

const DASHBOARDS = [
  ['Dashboard.vue', SIGNAL_DASHBOARD_HELP],
  ['TSPDashboard.vue', TSP_DASHBOARD_HELP],
];

test('dashboard help: every topic is filled in', () => {
  for (const [, help] of DASHBOARDS) {
    for (const [name, topic] of Object.entries(help)) {
      assert.ok(topic.title && typeof topic.title === 'string', `${name} has a title`);
      assert.ok(Array.isArray(topic.body) && topic.body.length, `${name} has a body`);
      for (const text of topic.body) assert.ok(text.trim().length > 20, `${name}: a real paragraph`);
      for (const section of topic.sections || []) {
        assert.ok(section.heading, `${name}: a section has a heading`);
        assert.ok(section.items.length, `${name}: ${section.heading} has items`);
        for (const item of section.items) assert.ok(item.trim().length > 10, `${name}: ${section.heading} item`);
      }
    }
  }
});

test('dashboard help: every card on each dashboard has its topic, and every topic a card', () => {
  for (const [file, help] of DASHBOARDS) {
    const used = topicsUsed(view(file));
    assert.ok(used.size >= 6, `${file} explains its cards`);
    for (const name of used) assert.ok(help[name], `${file} points at help.${name}, which exists`);
    for (const name of Object.keys(help)) assert.ok(used.has(name), `help.${name} is shown on ${file}`);
  }
});
