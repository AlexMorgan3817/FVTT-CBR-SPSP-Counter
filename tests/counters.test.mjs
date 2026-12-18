import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = (await readFile(new URL('../module.js', import.meta.url), 'utf8'))
  .replace('export const CBRStatSkillPointsCounter', 'const CBRStatSkillPointsCounter');

function setup(settings = {}) {
  const hooks = {};
  const defaults = { StatOffset: 0, SkillOffset: 0, Subtractive: true, StatMax_default: 62, SkillMax_default: 86 };
  vm.runInNewContext(source, {
    Hooks: { once() {}, on(name, fn) { hooks[name] = fn; } },
    game: { settings: { get(_id, key) { return settings[key] ?? defaults[key]; } } }
  });
  return hooks;
}

test('both sheet APIs render the correct actor without touching other sheets', () => {
  const hooks = setup({ StatOffset: 2, SkillOffset: 1 });
  const actor = {
    type: 'character',
    system: { stats: { emp: { value: 3, max: 8 }, ref: { value: 6 } } },
    itemTypes: { skill: [
      { name: 'Normal', system: { level: 4 } },
      { name: 'Difficult', system: { level: 3, difficulty: 'difficult' } }
    ] },
    getSkillLevel(name) { return name === 'Normal' ? 4 : 3; }
  };
  const first = { innerHTML: 'old' };
  const second = { innerHTML: 'untouched' };
  const root = { querySelector() { return first; } };
  hooks.renderActorSheet({ actor }, { jquery: '3', 0: root }, {});
  assert.match(first.innerHTML, /STAT: 50/);
  assert.match(first.innerHTML, /SKILL: 77/);
  assert.equal(second.innerHTML, 'untouched');
  first.innerHTML = 'old';
  hooks.renderActorSheetV2({ actor }, root, {});
  assert.match(first.innerHTML, /STAT: 50/);
  hooks.renderActorSheetV2({ actor: { type: 'npc' } }, root, {});
  assert.match(first.innerHTML, /STAT: 50/);
});

test('non-subtractive mode displays spent and maximum points', () => {
  const hooks = setup({ Subtractive: false });
  const target = {};
  const actor = { type: 'character', system: { stats: { ref: { value: 6 } } }, itemTypes: { skill: [] } };
  hooks.renderActorSheet({ actor }, { querySelector: () => target }, {});
  assert.match(target.innerHTML, /STAT: 6\/62/);
  assert.match(target.innerHTML, /SKILL: 0\/86/);
});
