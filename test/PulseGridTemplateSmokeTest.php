<?php declare(strict_types=1);

namespace Base3\PulseGrid\Test;

use RuntimeException;

final class PulseGridTemplateSmokeView {

	public array $_ = [];

	public function render(string $template): string {
		ob_start();
		include $template;
		return (string)ob_get_clean();
	}
}

$root = dirname(__DIR__);

foreach (['en', 'de'] as $language) {
	$strings = parse_ini_file($root . '/lang/Game/' . $language . '.ini', true, INI_SCANNER_RAW);
	if (!is_array($strings) || !isset($strings['pulsegrid'])) {
		throw new RuntimeException('Translation failed to parse: ' . $language);
	}

	$view = new PulseGridTemplateSmokeView();
	$view->_['bricks'] = $strings;
	$view->_['cssUrl'] = '/example/pulsegrid.css';
	$view->_['jsUrl'] = '/example/pulsegrid.js';
	$html = $view->render($root . '/tpl/Display/PulseGridDisplay.php');

	$checks = [
		str_contains($html, 'data-pg-root'),
		str_contains($html, 'data-pg-action="start"'),
		str_contains($html, 'data-pg-action="training"'),
		str_contains($html, 'data-pg-live'),
		str_contains($html, 'aria-live="polite"'),
		str_contains($html, '/example/pulsegrid.css'),
		str_contains($html, '/example/pulsegrid.js'),
		preg_match_all('/data-pg-lane="(up|right|down|left)"/', $html) === 4,
	];
	if (in_array(false, $checks, true)) {
		throw new RuntimeException('Invalid Pulse Grid markup: ' . $language);
	}

	$matches = [];
	if (preg_match('/data-pg-messages="([^"]+)"/', $html, $matches) !== 1) {
		throw new RuntimeException('Missing game translations: ' . $language);
	}
	$data = json_decode(html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'), true, 512, JSON_THROW_ON_ERROR);
	if (!isset($data['perfect'], $data['shielded'], $data['stasis'], $data['up'])) {
		throw new RuntimeException('Missing JavaScript messages: ' . $language);
	}
}

echo "Pulse Grid template smoke checks passed (en, de).\n";
