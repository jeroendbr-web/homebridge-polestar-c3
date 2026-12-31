'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'homebridge-ui/public/index.html'), 'utf8');
const schema = JSON.parse(fs.readFileSync(path.join(root, 'config.schema.json'), 'utf8'));
const props = schema.schema.properties;

test('the settings screen covers exactly the settings in the schema', () => {
    const keys = new Set([...html.matchAll(/data-key="(\w+)"/g)].map((m) => m[1]));
    assert.deepEqual([...keys].sort(), Object.keys(props).sort());
});

test('sliders have limits and choices match the schema', () => {
    for (const [tag, key] of [...html.matchAll(/<input type="range"[^>]*data-key="(\w+)"[^>]*>/g)]) {
        for (const p of ['minimum', 'maximum', 'default']) assert.equal(typeof props[key][p], 'number', `${p} in ${tag}`);
    }
    for (const [, key, buttons] of html.matchAll(/class="seg" data-key="(\w+)"[^>]*>(.*?)<\/div>/g)) {
        assert.deepEqual([...buttons.matchAll(/value="(\w+)"/g)].map((m) => m[1]), props[key].oneOf.map((o) => o.enum[0]));
    }
    const levels = html.match(/const LEVELS = \[([^\]]+)\]/)[1].match(/\w+/g);
    assert.deepEqual(levels, props.heatSteeringWheel.oneOf.map((o) => o.enum[0]));
});

test('the settings screen is enabled, published and its script parses', () => {
    assert.equal(schema.customUi, true);
    assert.ok(require('../package.json').files.includes('homebridge-ui/'));
    new Function(html.match(/<script>([\s\S]*)<\/script>/)[1]);
});
