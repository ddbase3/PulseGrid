<?php declare(strict_types=1);

namespace PulseGrid\SettingsTab;

use UiFoundation\Settings\AbstractFeatureSettingsTab;

/** Discoverable navigation entry; display operations authorize independently. */
final class PulsegridSettingsTab extends AbstractFeatureSettingsTab {

	public function getParentTabName(): ?string {
		return 'gamessettingstab';
	}

	public function getDisplayName(): ?string {
		return 'pulsegriddisplay';
	}

	public function getOrder(): int {
		return 20;
	}
}
