<?php
$bricks = $this->_['bricks']['pulsegrid'] ?? [];
$t = static fn(string $key, string $fallback): string => (string)($bricks[$key] ?? $fallback);
$escape = static fn(string $text): string => htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$labels = [
	'up' => ['arrow' => '&uarr;', 'label' => $t('north', 'NORTH'), 'key' => 'W / UP'],
	'right' => ['arrow' => '&rarr;', 'label' => $t('east', 'EAST'), 'key' => 'D / RIGHT'],
	'down' => ['arrow' => '&darr;', 'label' => $t('south', 'SOUTH'), 'key' => 'S / DOWN'],
	'left' => ['arrow' => '&larr;', 'label' => $t('west', 'WEST'), 'key' => 'A / LEFT']
];
$messages = [
	'waiting' => $t('waiting', 'STANDBY'),
	'offline' => $t('offline', 'OFFLINE'),
	'shieldInactive' => $t('shield_inactive', 'SHIELD OFFLINE'),
	'stasisInactive' => $t('stasis_inactive', 'STASIS IDLE'),
	'stasisName' => $t('stasis_name', 'STASIS'),
	'up' => $t('north', 'NORTH'),
	'right' => $t('east', 'EAST'),
	'down' => $t('south', 'SOUTH'),
	'left' => $t('west', 'WEST'),
	'signal' => $t('signal', 'SIGNAL'),
	'charge' => $t('charge', 'ENERGY'),
	'decoy' => $t('decoy', 'DECOY'),
	'clear' => $t('clear', 'CLEAR'),
	'perfect' => $t('perfect', 'PERFECT'),
	'good' => $t('good', 'NICE HIT'),
	'early' => $t('early', 'OUTSIDE TARGET'),
	'decoyHit' => $t('decoy_hit', 'DECOY TRIGGERED'),
	'breach' => $t('breach', 'SIGNAL BREACHED'),
	'shielded' => $t('shielded', 'SHIELD ABSORBED HIT'),
	'shieldReady' => $t('shield_ready', 'SHIELD ARMED'),
	'stasis' => $t('stasis', 'STASIS ENGAGED'),
	'overheat' => $t('overheat', 'SYSTEM OVERHEATED'),
	'energyNeeded' => $t('energy_needed', 'NOT ENOUGH ENERGY'),
	'shieldAlready' => $t('shield_already', 'SHIELD ALREADY ACTIVE'),
	'stasisAlready' => $t('stasis_already', 'STASIS ALREADY ACTIVE'),
	'wave' => $t('wave', 'WAVE'),
	'gameOver' => $t('game_over', 'CORE LOST'),
	'complete' => $t('complete', 'SHIFT COMPLETE'),
	'finalScore' => $t('final_score', 'FINAL SCORE'),
	'paused' => $t('paused', 'PAUSED'),
	'pauseReason' => $t('pause_reason', 'Focus lost. Resume when ready.'),
	'resume' => $t('resume', 'RESUME'),
	'again' => $t('again', 'PLAY AGAIN'),
	'start' => $t('start', 'START SHIFT'),
	'practiceOn' => $t('practice_on', 'TRAINING: ON'),
	'practiceOff' => $t('practice_off', 'TRAINING: OFF'),
	'heatLocked' => $t('heat_locked', 'COOLING DOWN'),
	'ready' => $t('ready', 'Ready for incoming signals.')
];
$encodedMessages = json_encode($messages, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
$cssUrl = $escape((string)$this->_['cssUrl']);
$jsUrl = (string)$this->_['jsUrl'];
?>
<link rel="stylesheet" href="<?php echo $cssUrl; ?>">
<section class="pulsegrid" data-pg-root data-pg-messages="<?php echo $escape($encodedMessages); ?>" aria-label="Pulse Grid">
	<div class="pg-shade" aria-hidden="true"></div>
	<header class="pg-header">
		<div>
			<span class="pg-eyebrow"><span class="pg-bullet" aria-hidden="true"></span> <?php echo $escape($t('eyebrow', 'BASE3 ARCADE / REACTION SYSTEM 01')); ?></span>
			<h2 class="pg-headline">PULSE<span>GRID</span><span class="pg-headline-dot">.</span></h2>
			<p class="pg-subtitle"><?php echo $escape($t('subtitle', 'Four lanes. One core. Every millisecond counts.')); ?></p>
		</div>
		<div class="pg-head-right">
			<div class="pg-season"><?php echo $escape($t('mission', 'OPERATION / LAST SIGNAL')); ?></div>
			<button type="button" class="pg-icon-button" data-pg-action="pause" disabled aria-label="<?php echo $escape($t('pause', 'Pause game')); ?>" title="<?php echo $escape($t('pause', 'Pause game')); ?>">
				<span aria-hidden="true">&#10074;&#10074;</span> <span><?php echo $escape($t('pause_short', 'PAUSE / P')); ?></span>
			</button>
		</div>
	</header>
	<div class="pg-metrics" role="group" aria-label="<?php echo $escape($t('status', 'Current game status')); ?>">
		<div class="pg-metric pg-metric-primary"><span><?php echo $escape($t('score', 'SCORE')); ?></span><strong data-pg-score>000000</strong><small><?php echo $escape($t('best', 'BEST')); ?> <b data-pg-best>000000</b></small></div>
		<div class="pg-metric"><span><?php echo $escape($t('time', 'TIME')); ?></span><strong><span data-pg-time>75</span><small>s</small></strong><div class="pg-metric-timeline"><i data-pg-timebar></i></div></div>
		<div class="pg-metric"><span><?php echo $escape($t('integrity', 'INTEGRITY')); ?></span><strong data-pg-health>4 / 4</strong><div class="pg-hearts" data-pg-hearts aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
		<div class="pg-metric"><span><?php echo $escape($t('combo', 'COMBO')); ?></span><strong><span data-pg-combo>0</span> <small data-pg-multiplier>x1</small></strong><div class="pg-metric-bottom"><?php echo $escape($t('wave', 'WAVE')); ?> <span data-pg-wave>01</span> / 04</div></div>
	</div>
	<div class="pg-layout">
		<div class="pg-play-area" tabindex="-1" role="region" aria-label="<?php echo $escape($t('matrix', 'SIGNAL MATRIX')); ?>">
			<div class="pg-board-top"><span><span class="pg-online" aria-hidden="true"></span> <?php echo $escape($t('matrix', 'SIGNAL MATRIX')); ?></span><span><?php echo $escape($t('target', 'HIT THE TARGET BAND')); ?></span></div>
			<div class="pg-lanes" role="group" aria-label="<?php echo $escape($t('lanes', 'Four signal lanes')); ?>">
			<?php foreach ($labels as $direction => $info): ?>
			<button type="button" class="pg-lane" data-pg-lane="<?php echo $direction; ?>" disabled>
				<span class="pg-lane-top"><span class="pg-lane-direction"><span class="pg-lane-arrow" aria-hidden="true"><?php echo $info['arrow']; ?></span><span><?php echo $escape($info['label']); ?></span></span><span class="pg-lane-key"><?php echo $escape($info['key']); ?></span></span>
				<span class="pg-track" aria-hidden="true"><span class="pg-track-ticks"></span><span class="pg-hit-zone"></span><span class="pg-hit-line"></span><span class="pg-pulse" data-pg-pulse hidden><span data-pg-pulse-mark>*</span></span></span>
				<span class="pg-lane-bottom"><span data-pg-type><?php echo $escape($t('waiting', 'STANDBY')); ?></span><span data-pg-eta>--</span></span>
			</button>
			<?php endforeach; ?>
			</div>
			<div class="pg-core-panel">
				<div class="pg-core-insignia" aria-hidden="true"><div><span></span></div></div>
				<div class="pg-core-copy"><span><?php echo $escape($t('core', 'REACTOR STATUS')); ?></span><strong data-pg-core><?php echo $escape($t('ready', 'Ready for incoming signals.')); ?></strong></div>
				<div class="pg-core-live"><span class="pg-core-pip" aria-hidden="true"></span><span data-pg-core-mode><?php echo $escape($t('offline', 'OFFLINE')); ?></span></div>
			</div>
			<div class="pg-cover" data-pg-cover>
				<div class="pg-cover-card">
					<span class="pg-cover-eyebrow"><?php echo $escape($t('intro_kicker', 'NEW MISSION')); ?></span>
					<h3 data-pg-cover-title><?php echo $escape($t('intro_title', 'HOLD THE LINE')); ?></h3>
					<p data-pg-cover-text><?php echo $escape($t('intro_text', 'Catch blue signals and golden energy in the marked zone. Ignore red decoys.')); ?></p>
					<button type="button" class="pg-main-button" data-pg-action="start"><span data-pg-start-label><?php echo $escape($t('start', 'START SHIFT')); ?></span> <span aria-hidden="true">&rarr;</span></button>
					<button type="button" class="pg-mode-button" data-pg-action="training" aria-pressed="false" data-pg-mode><?php echo $escape($t('practice_off', 'TRAINING: OFF')); ?></button>
					<p class="pg-cover-note"><?php echo $escape($t('training_hint', 'Training increases timing windows and slows the signals.')); ?></p>
				</div>
			</div>
		</div>
		<aside class="pg-side">
			<section class="pg-side-card">
				<div class="pg-side-title"><span><?php echo $escape($t('tactics', 'TACTICAL SYSTEMS')); ?></span><span class="pg-label-tag">02 <?php echo $escape($t('abilities', 'ABILITIES')); ?></span></div>
				<div class="pg-energy-head"><span><?php echo $escape($t('energy', 'ENERGY RESERVE')); ?></span><strong><span data-pg-energy>30</span><small> / 100</small></strong></div>
				<div class="pg-meter"><span data-pg-energybar></span></div>
				<button type="button" class="pg-ability pg-shield" data-pg-action="shield" disabled><span class="pg-ability-icon" aria-hidden="true">&#9671;</span><span class="pg-ability-copy"><strong><?php echo $escape($t('shield', 'SHIELD')); ?></strong><small><?php echo $escape($t('shield_info', 'Blocks the next core breach')); ?></small></span><span class="pg-price"><b>45</b><small>Q</small></span></button>
				<button type="button" class="pg-ability pg-stasis" data-pg-action="stasis" disabled><span class="pg-ability-icon" aria-hidden="true">&#9201;</span><span class="pg-ability-copy"><strong><?php echo $escape($t('stasis_name', 'STASIS')); ?></strong><small><?php echo $escape($t('stasis_info', 'Slows incoming signals')); ?></small></span><span class="pg-price"><b>55</b><small>SPACE</small></span></button>
				<div class="pg-active-effects"><span data-pg-shield-state><?php echo $escape($t('shield_inactive', 'SHIELD OFFLINE')); ?></span><span data-pg-stasis-state><?php echo $escape($t('stasis_inactive', 'STASIS IDLE')); ?></span></div>
			</section>
			<section class="pg-side-card pg-guide">
				<div class="pg-side-title"><?php echo $escape($t('protocol', 'FIELD PROTOCOL')); ?></div>
				<div class="pg-guide-row"><span class="pg-legend pg-legend-blue"></span><span><?php echo $escape($t('signal_rule', 'BLUE: intercept in the target band')); ?></span></div>
				<div class="pg-guide-row"><span class="pg-legend pg-legend-gold"></span><span><?php echo $escape($t('energy_rule', 'GOLD: collect bonus energy')); ?></span></div>
				<div class="pg-guide-row"><span class="pg-legend pg-legend-red"></span><span><?php echo $escape($t('decoy_rule', 'RED: avoid pressing this lane')); ?></span></div>
				<div class="pg-divider"></div>
				<div class="pg-guide-row pg-guide-keys"><strong>W A S D</strong><span><?php echo $escape($t('move_rule', 'or arrow keys; tap a lane on touch')); ?></span></div>
				<div class="pg-heat-head"><span><?php echo $escape($t('heat', 'SYSTEM HEAT')); ?></span><strong data-pg-heat>0%</strong></div>
				<div class="pg-meter pg-meter-heat"><span data-pg-heatbar></span></div>
			</section>
		</aside>
	</div>
	<footer class="pg-footer"><span><?php echo $escape($t('footer_left', 'SESSION LOCAL / NO TRACKING')); ?></span><span><?php echo $escape($t('footer_right', 'P PAUSE / W A S D / ARROWS / Q / SPACE')); ?></span></footer>
	<div class="pg-sr-only" data-pg-live role="status" aria-live="polite" aria-atomic="true"></div>
</section>
<script>
(function() {
	'use strict';
	const scriptUrl = <?php echo json_encode($jsUrl, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR); ?>;
	if (window.PulseGridGame) {
		window.PulseGridGame.mountAll();
		return;
	}
	let script = document.querySelector('script[data-pg-script]');
	if (!script) {
		script = document.createElement('script');
		script.src = scriptUrl;
		script.dataset.pgScript = '1';
		document.head.appendChild(script);
	}
	script.addEventListener('load', function() { window.PulseGridGame.mountAll(); }, { once: true });
})();
</script>
