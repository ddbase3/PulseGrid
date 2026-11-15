<?php declare(strict_types=1);

namespace Base3\PulseGrid\Display;

use Base3\CoreFoundation\Api\IAssetResolver;
use Base3\CoreFoundation\Api\IDisplay;
use Base3\CoreFoundation\Api\IHelp;
use Base3\CoreFoundation\Api\IMvcView;

final class PulseGridDisplay implements IDisplay, IHelp {

	public function __construct(
		private readonly IMvcView $view,
		private readonly IAssetResolver $assetResolver
	) {}

	public static function getName(): string {
		return 'pulsegriddisplay';
	}

	public function setData($data): void {
		// The game is client-side and requires no server-side state.
	}

	public function getHelp(): string {
		return 'Pulse Grid: intercept valid signals at the timing line, avoid decoys, and use shield or stasis tactically.';
	}

	public function getOutput(string $out = 'html', bool $final = false): string {
		if ($out !== 'html') {
			return '';
		}

		$this->view->setPath(DIR_PLUGIN . 'PulseGrid');
		$this->view->loadBricks('Game');
		$this->view->setTemplate('Display/PulseGridDisplay.php');
		$this->view->assign('cssUrl', $this->assetResolver->resolve('plugin/PulseGrid/assets/game/pulsegrid.css'));
		$this->view->assign('jsUrl', $this->assetResolver->resolve('plugin/PulseGrid/assets/game/pulsegrid.js'));

		return $this->view->loadTemplate();
	}
}
