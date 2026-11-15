<?php declare(strict_types=1);

namespace Base3\PulseGrid;

use Base3\CoreFoundation\Api\IContainer;
use Base3\CoreFoundation\Api\IPlugin;

final class PulseGridPlugin implements IPlugin {

	public function __construct(private readonly IContainer $container) {}

	public static function getName(): string {
		return 'pulsegridplugin';
	}

	public function init(): void {
		$this->container->set(self::getName(), $this, IContainer::SHARED);
	}
}
