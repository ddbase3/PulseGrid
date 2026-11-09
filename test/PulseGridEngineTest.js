'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {PulseGridEngine} = require('../assets/game/pulsegrid.js');

function runningEngine() {
	const engine = new PulseGridEngine(() => 0);
	engine.start();
	engine.takeEvents();
	return engine;
}

test('starts with four lives and stores no persistent score', () => {
	const engine = runningEngine();
	assert.equal(engine.status, 'running');
	assert.equal(engine.duration, 75);
	assert.equal(engine.health, 4);
	assert.equal(engine.score, 0);
	assert.equal(engine.energy, 30);
	assert.equal(engine.best, 0);
});

test('reward timing, energy, and combos are deterministic', () => {
	const engine = runningEngine();
	for (let index = 0; index < 5; index++) {
		engine.pulses.up = {type: 'signal', progress: .82, duration: 2};
		assert.equal(engine.press('up'), true);
		if (index < 4) engine.step(.12);
	}
	assert.equal(engine.score, 900); // 4 x 150, then 300 at x2.
	assert.equal(engine.combo, 5);
	assert.equal(engine.multiplier, 2);
	assert.equal(engine.energy, 95);
	assert.equal(engine.pulses.up, null);
});

test('a mistimed intercept heats the system but leaves the pulse in the lane', () => {
	const engine = runningEngine();
	engine.pulses.right = {type: 'signal', progress: .2, duration: 2};
	assert.equal(engine.press('right'), false);
	assert.equal(engine.heat, 15);
	assert.equal(engine.pulses.right.type, 'signal');
	assert.equal(engine.score, 0);
});

test('collecting an energy capsule enables a shield that absorbs one breach', () => {
	const engine = runningEngine();
	engine.pulses.down = {type: 'charge', progress: .8, duration: 2};
	assert.equal(engine.press('down'), true);
	assert.equal(engine.energy, 62);
	assert.equal(engine.activateShield(), true);
	assert.equal(engine.energy, 17);
	assert.equal(engine.shield, true);
	engine.breach();
	assert.equal(engine.health, 4);
	assert.equal(engine.shield, false);
	engine.breach();
	assert.equal(engine.health, 3);
});

test('red decoys damage the core only when actively intercepted', () => {
	const engine = runningEngine();
	engine.pulses.left = {type: 'decoy', progress: .8, duration: 2};
	assert.equal(engine.press('left'), false);
	assert.equal(engine.health, 3);
	engine.pulses.left = {type: 'decoy', progress: .98, duration: .12};
	engine.step(.12);
	assert.equal(engine.health, 3);
});

test('stasis consumes energy and slows pulse travel without freezing the shift clock', () => {
	const engine = runningEngine();
	engine.energy = 60;
	engine.pulses.up = {type: 'signal', progress: .2, duration: 2};
	assert.equal(engine.activateStasis(), true);
	assert.equal(engine.energy, 5);
	engine.step(.1);
	assert.ok(Math.abs(engine.pulses.up.progress - .219) < 0.000001);
	assert.ok(engine.elapsed > 0);
	assert.ok(engine.remaining < 75);
	assert.equal(engine.activateStasis(), false);
});

test('pausing stops all timers and resumes without skipping forward', () => {
	const engine = runningEngine();
	engine.step(.1);
	const currentTime = engine.remaining;
	assert.equal(engine.pause(), true);
	engine.step(.12);
	assert.equal(engine.remaining, currentTime);
	assert.equal(engine.resume(), true);
	engine.step(.1);
	assert.ok(engine.remaining < currentTime);
});

test('training mode increases the reaction window and slows the level', () => {
	const engine = new PulseGridEngine(() => 0);
	assert.equal(engine.setTraining(true), true);
	engine.start();
	assert.equal(engine.duration, 90);
	assert.equal(engine.setTraining(false), false);
	engine.pulses.up = {type: 'signal', progress: .55, duration: 3};
	assert.equal(engine.press('up'), true);
});

test('four breaches end the run, and restart retains only the in-page best', () => {
	const engine = runningEngine();
	engine.score = 600;
	for (let index = 0; index < 4; index++) engine.breach();
	assert.equal(engine.status, 'over');
	assert.equal(engine.endReason, 'gameOver');
	assert.equal(engine.best, 600);
	assert.equal(engine.start(), true);
	assert.equal(engine.health, 4);
	assert.equal(engine.score, 0);
	assert.equal(engine.best, 600);
});

test('surviving the clock completes the shift', () => {
	const engine = runningEngine();
	engine.elapsed = 74.95;
	engine.spawnRemaining = 100;
	engine.step(.1);
	assert.equal(engine.status, 'over');
	assert.equal(engine.endReason, 'complete');
	assert.equal(engine.remaining, 0);
});

test('signal expiration damages the core; empty lane spawns are not duplicated', () => {
	const engine = runningEngine();
	engine.pulses.up = {type: 'signal', progress: .99, duration: 1};
	engine.spawnRemaining = 100;
	engine.step(.1);
	assert.equal(engine.health, 3);
	for (const direction of ['up', 'right', 'down', 'left']) {
		engine.pulses[direction] = {type: 'signal', progress: 0, duration: 2};
	}
	assert.equal(engine.spawn(), false);
});


test('spawning emits an accessible signal notice with direction and type', () => {
	const engine = runningEngine();
	assert.equal(engine.spawn(), true);
	const events = engine.takeEvents();
	assert.equal(events.length, 1);
	assert.equal(events[0].type, 'spawn');
	assert.equal(events[0].direction, 'up');
	assert.equal(events[0].pulseType, 'signal');
});

test('high heat briefly locks interception and then dissipates', () => {
	const engine = runningEngine();
	engine.heat = 100;
	engine.pulses.up = {type: 'signal', progress: .82, duration: 15};
	assert.equal(engine.press('up'), false);
	assert.equal(engine.pulses.up.type, 'signal');
	for (let tick = 0; tick < 6; tick++) engine.step(.12);
	assert.ok(engine.heat < 95);
	assert.equal(engine.press('up'), true);
});
