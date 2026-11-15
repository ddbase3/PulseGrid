<?php declare(strict_types=1);

namespace Base3\PulseGrid\Test\SettingsTab;

use Base3\PulseGrid\SettingsTab\PulsegridSettingsTab;
use PHPUnit\Framework\TestCase;
use ReflectionClass;

final class PulsegridSettingsTabTest extends TestCase {

	public function testDiscoverableSettingsTabOwnsItsFeatureAndParent(): void {
		$tab = (new ReflectionClass(PulsegridSettingsTab::class))->newInstanceWithoutConstructor();
		self::assertSame('pulsegridsettingstab', PulsegridSettingsTab::getName());
		self::assertSame('gamessettingstab', $tab->getParentTabName());
		self::assertSame('pulsegriddisplay', $tab->getDisplayName());
		self::assertSame(20, $tab->getOrder());
		self::assertSame(['group' => 'administration'], $tab->getDefaultAudience());
		self::assertSame(PulsegridSettingsTab::getName(), $tab->getPermissions()[0]->permission);
	}
}
