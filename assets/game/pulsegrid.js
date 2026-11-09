(function(scope) {
	'use strict';

	const DIRECTIONS = ['up', 'right', 'down', 'left'];
	const SHIELD_COST = 45;
	const STASIS_COST = 55;

	class PulseGridEngine {

		constructor(random = Math.random) {
			this.random = random;
			this.best = 0;
			this.training = false;
			this.reset();
		}

		reset() {
			this.status = 'ready';
			this.endReason = '';
			this.duration = this.training ? 90 : 75;
			this.remaining = this.duration;
			this.elapsed = 0;
			this.health = 4;
			this.maxHealth = 4;
			this.score = 0;
			this.combo = 0;
			this.maxCombo = 0;
			this.energy = 30;
			this.heat = 0;
			this.shield = false;
			this.stasisRemaining = 0;
			this.inputCooldown = 0;
			this.spawnRemaining = 0.8;
			this.pulses = {up: null, right: null, down: null, left: null};
			this.events = [];
		}

		get wave() {
			return Math.min(4, 1 + Math.floor(this.elapsed / (this.duration / 4)));
		}

		get multiplier() {
			return Math.min(5, 1 + Math.floor(Math.max(0, this.combo - 1) / 4));
		}

		setTraining(enabled) {
			if (this.status !== 'ready') return false;
			this.training = Boolean(enabled);
			this.reset();
			return true;
		}

		start() {
			if (this.status !== 'ready' && this.status !== 'over') return false;
			this.reset();
			this.status = 'running';
			this.events.push({type: 'start'});
			return true;
		}

		pause() {
			if (this.status !== 'running') return false;
			this.status = 'paused';
			return true;
		}

		resume() {
			if (this.status !== 'paused') return false;
			this.status = 'running';
			return true;
		}

		step(seconds) {
			if (this.status !== 'running') return;
			const dt = Math.max(0, Math.min(0.12, Number(seconds) || 0));
			if (dt === 0) return;
			this.elapsed += dt;
			this.remaining = Math.max(0, this.duration - this.elapsed);
			this.heat = Math.max(0, this.heat - 10 * dt);
			this.inputCooldown = Math.max(0, this.inputCooldown - dt);

			const timeFactor = this.stasisRemaining > 0 ? 0.38 : 1;
			this.stasisRemaining = Math.max(0, this.stasisRemaining - dt);

			for (const direction of DIRECTIONS) {
				const pulse = this.pulses[direction];
				if (!pulse) continue;
				pulse.progress += dt * timeFactor / pulse.duration;
				if (pulse.progress < 1) continue;
				this.pulses[direction] = null;
				if (pulse.type === 'signal') this.breach();
				if (this.status === 'over') return;
			}

			if (this.health <= 0) {
				this.finish('gameOver');
				return;
			}

			if (this.remaining <= 0) {
				this.finish('complete');
				return;
			}

			this.spawnRemaining -= dt;
			if (this.spawnRemaining <= 0) {
				this.spawn();
				const interval = (this.training ? 1.70 : 1.35) - (this.wave - 1) * 0.13;
				this.spawnRemaining = Math.max(0.60, interval);
			}
		}

		spawn() {
			if (this.status !== 'running') return false;
			const available = DIRECTIONS.filter((direction) => this.pulses[direction] === null);
			if (available.length === 0) return false;
			const direction = available[Math.min(available.length - 1, Math.floor(this.random() * available.length))];
			const kind = this.random();
			const type = kind < 0.70 ? 'signal' : kind < 0.88 ? 'charge' : 'decoy';
			const duration = (this.training ? 3.5 : 2.5) - (this.wave - 1) * (this.training ? 0.13 : 0.19);
			this.pulses[direction] = {type, progress: 0, duration};
			this.events.push({type: 'spawn', direction, pulseType: type, duration});
			return true;
		}

		press(direction) {
			if (this.status !== 'running' || !DIRECTIONS.includes(direction)) return false;
			if (this.inputCooldown > 0) return false;
			this.inputCooldown = 0.11;

			if (this.heat >= 95) {
				this.events.push({type: 'overheat'});
				return false;
			}

			const pulse = this.pulses[direction];
			const lower = this.training ? 0.52 : 0.65;
			const upper = this.training ? 0.97 : 0.94;
			if (!pulse || pulse.progress < lower || pulse.progress > upper) {
				this.combo = 0;
				this.heat = Math.min(100, this.heat + 15);
				this.events.push({type: 'early', direction});
				return false;
			}

			this.pulses[direction] = null;
			if (pulse.type === 'decoy') {
				this.combo = 0;
				this.heat = Math.min(100, this.heat + 22);
				this.breach('decoyHit');
				return false;
			}

			const perfect = pulse.progress >= 0.77 && pulse.progress <= 0.88;
			this.combo++;
			this.maxCombo = Math.max(this.maxCombo, this.combo);
			const basePoints = pulse.type === 'charge' ? 70 : 100;
			const points = Math.round(basePoints * this.multiplier * (perfect ? 1.5 : 1));
			this.score += points;
			this.energy = Math.min(100, this.energy + (pulse.type === 'charge' ? 32 : perfect ? 13 : 9));
			this.heat = Math.max(0, this.heat - (perfect ? 11 : 5));
			this.events.push({type: perfect ? 'perfect' : 'good', direction, points, combo: this.combo});
			return true;
		}

		breach(reason = 'breach') {
			this.combo = 0;
			if (this.shield) {
				this.shield = false;
				this.events.push({type: 'shielded'});
				return;
			}
			this.health = Math.max(0, this.health - 1);
			this.events.push({type: reason});
			if (this.health <= 0) this.finish('gameOver');
		}

		activateShield() {
			if (this.status !== 'running') return false;
			if (this.shield) {
				this.events.push({type: 'shieldAlready'});
				return false;
			}
			if (this.energy < SHIELD_COST) {
				this.events.push({type: 'energyNeeded'});
				return false;
			}
			this.energy -= SHIELD_COST;
			this.shield = true;
			this.events.push({type: 'shieldReady'});
			return true;
		}

		activateStasis() {
			if (this.status !== 'running') return false;
			if (this.stasisRemaining > 0) {
				this.events.push({type: 'stasisAlready'});
				return false;
			}
			if (this.energy < STASIS_COST) {
				this.events.push({type: 'energyNeeded'});
				return false;
			}
			this.energy -= STASIS_COST;
			this.stasisRemaining = 3.5;
			this.events.push({type: 'stasis'});
			return true;
		}

		finish(reason) {
			if (this.status === 'over') return;
			this.status = 'over';
			this.endReason = reason;
			this.best = Math.max(this.best, this.score);
			this.events.push({type: 'end', reason});
		}

		takeEvents() {
			return this.events.splice(0);
		}
	}

	if (typeof module !== 'undefined' && module.exports) {
		module.exports = {PulseGridEngine};
	}

	if (!scope || !scope.document) return;

	class PulseGridView {

		constructor(root, onDispose) {
			this.root = root;
			this.onDispose = onDispose;
			this.disposed = false;
			this.engine = new PulseGridEngine();
			this.messages = JSON.parse(root.dataset.pgMessages);
			this.frameId = null;
			this.lastFrame = 0;
			this.overlayStatus = null;
			this.live = root.querySelector('[data-pg-live]');
			this.cover = root.querySelector('[data-pg-cover]');
			this.lanes = {};
			for (const direction of DIRECTIONS) {
				this.lanes[direction] = root.querySelector('[data-pg-lane="' + direction + '"]');
			}
			this.onClick = this.onClick.bind(this);
			this.onKeydown = this.onKeydown.bind(this);
			this.onHidden = this.onHidden.bind(this);
			this.onFrame = this.onFrame.bind(this);
			root.addEventListener('click', this.onClick);
			scope.document.addEventListener('keydown', this.onKeydown);
			scope.document.addEventListener('visibilitychange', this.onHidden);
			scope.addEventListener('blur', this.onHidden);
			this.removalObserver = new MutationObserver(() => {
				if (!this.root.isConnected) this.dispose();
			});
			this.removalObserver.observe(scope.document.body, {childList: true, subtree: true});
			this.render();
		}

		text(selector, value) {
			const el = this.root.querySelector(selector);
			const updated = String(value);
			if (el && el.textContent !== updated) el.textContent = updated;
		}

		announce(message) {
			this.live.textContent = message;
		}

		onClick(event) {
			const button = event.target.closest('button');
			if (!button || !this.root.contains(button)) return;
			if (button.dataset.pgLane) {
				this.engine.press(button.dataset.pgLane);
			} else {
				switch (button.dataset.pgAction) {
					case 'start':
						if (this.engine.status === 'paused') this.engine.resume();
						else this.engine.start();
						this.lastFrame = 0;
						this.startLoop();
						this.root.querySelector('.pg-play-area').focus();
						break;
					case 'pause':
						this.engine.pause();
						this.announce(this.messages.paused);
						break;
					case 'shield':
						this.engine.activateShield();
						break;
					case 'stasis':
						this.engine.activateStasis();
						break;
					case 'training':
						this.engine.setTraining(!this.engine.training);
						this.renderOverlay();
						break;
				}
			}
			this.handleEvents();
			this.render();
			if (this.engine.status === 'paused') this.root.querySelector('[data-pg-action="start"]').focus();
		}

		onKeydown(event) {
			if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
			const target = event.target;
			if (target instanceof HTMLElement && (target.closest('input, textarea, select, [contenteditable="true"]'))) return;
			const key = event.key.toLowerCase();
			if (event.code === 'Space' && target instanceof HTMLElement && target.closest('button')) return;
			const keymap = {
				arrowup: 'up', w: 'up', arrowright: 'right', d: 'right',
				arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left'
			};
			if (key === 'p' || key === 'escape') {
				if (this.engine.status === 'running') {
					this.engine.pause();
				} else if (this.engine.status === 'paused') {
					this.engine.resume();
					this.lastFrame = 0;
					this.startLoop();
				} else return;
			} else {
				if (this.engine.status !== 'running') return;
				if (keymap[key]) this.engine.press(keymap[key]);
				else if (key === 'q') this.engine.activateShield();
				else if (event.code === 'Space') this.engine.activateStasis();
				else return;
			}
			event.preventDefault();
			this.handleEvents();
			this.render();
			if (this.engine.status === 'paused') this.root.querySelector('[data-pg-action="start"]').focus();
		}

		onHidden() {
			if (this.engine.pause()) {
				this.announce(this.messages.pauseReason);
				this.render();
			}
		}

		startLoop() {
			if (this.frameId !== null || this.engine.status !== 'running') return;
			this.frameId = scope.requestAnimationFrame(this.onFrame);
		}

		onFrame(now) {
			this.frameId = null;
			if (!this.root.isConnected) {
				this.dispose();
				return;
			}
			if (this.engine.status === 'running') {
					const dt = this.lastFrame === 0 ? 0 : (now - this.lastFrame) / 1000;
					this.lastFrame = now;
					this.engine.step(dt);
					this.handleEvents();
					this.render();
					this.startLoop();
				}
		}

		handleEvents() {
			for (const event of this.engine.takeEvents()) {
				let feedback = '';
				if (event.type === 'start') feedback = this.messages.ready;
				else if (event.type === 'end') feedback = this.messages[event.reason] + '. ' + this.messages.finalScore + ': ' + this.engine.score;
				else if (event.type === 'spawn') feedback = this.messages[event.pulseType] + ' ' + this.messages[event.direction] + ', ' + event.duration.toFixed(1) + 's';
				else feedback = (this.messages[event.type] || event.type) + (event.points ? ' +' + event.points : '');
				this.announce(feedback);
				this.text('[data-pg-core]', feedback);
			}
		}

		render() {
			const game = this.engine;
			this.text('[data-pg-score]', String(game.score).padStart(6, '0'));
			this.text('[data-pg-best]', String(game.best).padStart(6, '0'));
			this.text('[data-pg-time]', Math.ceil(game.remaining));
			this.text('[data-pg-health]', game.health + ' / ' + game.maxHealth);
			this.text('[data-pg-combo]', game.combo);
			this.text('[data-pg-multiplier]', 'x' + game.multiplier);
			this.text('[data-pg-wave]', String(game.wave).padStart(2, '0'));
			this.text('[data-pg-energy]', Math.floor(game.energy));
			this.text('[data-pg-heat]', Math.round(game.heat) + '%');
			this.root.querySelector('[data-pg-timebar]').style.width = (100 * game.remaining / game.duration) + '%';
			this.root.querySelector('[data-pg-energybar]').style.width = game.energy + '%';
			this.root.querySelector('[data-pg-heatbar]').style.width = game.heat + '%';
			this.root.querySelectorAll('[data-pg-hearts] i').forEach((heart, index) => heart.classList.toggle('is-lost', index >= game.health));

			for (const direction of DIRECTIONS) {
				const button = this.lanes[direction];
				const pulse = game.pulses[direction];
				const symbol = button.querySelector('[data-pg-pulse]');
				button.disabled = game.status !== 'running';
				button.classList.toggle('is-perfect', Boolean(pulse && pulse.progress >= .77 && pulse.progress <= .88 && pulse.type !== 'decoy'));
				button.classList.toggle('is-danger', Boolean(pulse && pulse.progress >= .65 && pulse.type === 'decoy'));
				symbol.hidden = !pulse;
				if (!pulse) {
					this.textIn(button, '[data-pg-type]', this.messages.waiting);
					this.textIn(button, '[data-pg-eta]', '--');
					continue;
				}
				symbol.dataset.pgType = pulse.type;
				symbol.style.left = (91 - pulse.progress * 78).toFixed(2) + '%';
				symbol.querySelector('[data-pg-pulse-mark]').textContent = pulse.type === 'signal' ? 'S' : pulse.type === 'charge' ? '+' : '!';
				this.textIn(button, '[data-pg-type]', this.messages[pulse.type]);
				this.textIn(button, '[data-pg-eta]', Math.max(0, (1 - pulse.progress) * pulse.duration).toFixed(1) + 's');
			}

			const shieldBtn = this.root.querySelector('[data-pg-action="shield"]');
			const stasisBtn = this.root.querySelector('[data-pg-action="stasis"]');
			shieldBtn.disabled = game.status !== 'running' || game.energy < SHIELD_COST || game.shield;
			stasisBtn.disabled = game.status !== 'running' || game.energy < STASIS_COST || game.stasisRemaining > 0;
			shieldBtn.classList.toggle('is-armed', game.shield);
			stasisBtn.classList.toggle('is-armed', game.stasisRemaining > 0);
			this.root.querySelector('[data-pg-action="pause"]').disabled = game.status !== 'running';
			this.root.querySelector('[data-pg-shield-state]').classList.toggle('is-active', game.shield);
			this.root.querySelector('[data-pg-stasis-state]').classList.toggle('is-active', game.stasisRemaining > 0);
			this.text('[data-pg-shield-state]', game.shield ? this.messages.shieldReady : this.messages.shieldInactive);
			this.text('[data-pg-stasis-state]', game.stasisRemaining > 0 ? this.messages.stasisName + ' ' + game.stasisRemaining.toFixed(1) + 's' : this.messages.stasisInactive);
			this.text('[data-pg-core-mode]', game.status === 'running' ? this.messages.wave + ' ' + game.wave : game.status === 'ready' ? this.messages.offline : game.status === 'paused' ? this.messages.paused : this.messages[game.endReason]);

			if (this.overlayStatus !== game.status) {
				this.overlayStatus = game.status;
				this.renderOverlay();
			}
		}

		textIn(parent, selector, value) {
			const el = parent.querySelector(selector);
			const updated = String(value);
			if (el.textContent !== updated) el.textContent = updated;
		}

		renderOverlay() {
			const game = this.engine;
			this.cover.hidden = game.status === 'running';
			const button = this.root.querySelector('[data-pg-action="training"]');
			const note = this.root.querySelector('.pg-cover-note');
			button.hidden = game.status !== 'ready';
			note.hidden = game.status !== 'ready';
			if (game.status === 'ready') {
				button.setAttribute('aria-pressed', String(game.training));
				this.text('[data-pg-mode]', game.training ? this.messages.practiceOn : this.messages.practiceOff);
				this.text('[data-pg-time]', Math.ceil(game.remaining));
			} else if (game.status === 'paused') {
				this.text('[data-pg-cover-title]', this.messages.paused);
				this.text('[data-pg-cover-text]', this.messages.pauseReason);
				this.text('[data-pg-start-label]', this.messages.resume);
			} else if (game.status === 'over') {
				this.text('[data-pg-cover-title]', this.messages[game.endReason]);
				this.text('[data-pg-cover-text]', this.messages.finalScore + ': ' + game.score + ' / ' + this.messages.wave + ': ' + game.wave);
				this.text('[data-pg-start-label]', this.messages.again);
				this.root.querySelector('[data-pg-action="start"]').focus();
			}
		}

		dispose() {
			if (this.disposed) return;
			this.disposed = true;
			this.removalObserver.disconnect();
			this.root.removeEventListener('click', this.onClick);
			scope.document.removeEventListener('keydown', this.onKeydown);
			scope.document.removeEventListener('visibilitychange', this.onHidden);
			scope.removeEventListener('blur', this.onHidden);
			if (this.frameId !== null) scope.cancelAnimationFrame(this.frameId);
			this.onDispose(this.root);
		}
	}

	const mounted = new Map();
	scope.PulseGridGame = {
		mountAll() {
			for (const [root, instance] of mounted) {
				if (!root.isConnected) instance.dispose();
			}
			for (const root of scope.document.querySelectorAll('[data-pg-root]')) {
				if (mounted.has(root)) continue;
				mounted.set(root, new PulseGridView(root, (removed) => mounted.delete(removed)));
			}
		}
	};
	scope.PulseGridGame.mountAll();
})(typeof window !== 'undefined' ? window : null);
