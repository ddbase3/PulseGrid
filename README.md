# Pulse Grid

Pulse Grid is an independent BASE3 game plugin. It mixes rapid reaction with tactical resource decisions. Four incoming lanes contain blue signals, golden energy capsules, and red decoys. The player must intercept valid pulses within the marked timing band and decide when to spend energy on a shield or a temporary slowdown.

## Features

- 75-second run with four increasing waves, four reactor lives, precise hits, combos, and a session-only best score.
- Energy economy: the shield absorbs one breach for 45 energy; stasis slows incoming pulses for 3.5 seconds for 55 energy.
- Failed hits increase system heat and can briefly block further interceptions.
- Optional training run with a 90-second clock, slower pulses, and wider interception window.
- Keyboard and pointer/touch operation, visible focus, text cues in addition to colors, pause controls, and automatic pause on tab changes or loss of browser focus.
- Responsive dark interface with reduced-motion and forced-colors support. No data store, account, or external services.

## Controls

| Action | Key | Pointer / touch |
| --- | --- | --- |
| Intercept north/east/south/west | Up/Right/Down/Left or W/D/S/A | Press the corresponding lane |
| Shield | Q | SHIELD button |
| Stasis | Space | STASIS button |
| Pause or resume | P or Escape | PAUSE / resume button |
| Start, restart, training | Focus and activate buttons | Press visible buttons |

## BASE3 integration

The discoverable plugin class is `Base3\PulseGrid\PulseGridPlugin` (`IPlugin`). Its output is `Base3\PulseGrid\Display\PulseGridDisplay` (`IDisplay`, `IHelp`), addressable by the globally unique output name `pulsegriddisplay`. It uses BASE3's `IMvcView` and `IAssetResolver` without host-specific dependencies.

The plugin is installable as `plugin/PulseGrid` in standalone BASE3 or as
`components/Base3/PulseGrid` in the current ILIAS 10 deployment. The existing
`Base3IliasModuleRegistry` discovers the `base3.json` manifest at either
location and resolves assets through the current host asset resolver.

`PulsegridSettingsTab` is discoverable as an `ISettingsTab` and `IFeature`,
and places the existing `pulsegriddisplay` under ClientStack's Games category.
The tab's default audience is the BASE3 `administration` group and can be
configured through the existing feature administration. It does not add a
second permission check to the independently accessible browser game.

## Tests

Run from the module root:

```sh
node --test test/PulseGridEngineTest.js
php test/PulseGridTemplateSmokeTest.php
php -l src/PulseGridPlugin.php
php -l src/Display/PulseGridDisplay.php
php -l tpl/Display/PulseGridDisplay.php
```

The engine tests exercise scoring, reaction windows, red decoys, energy abilities, shield protection, failure, pauses, timing, training mode, and signal announcements. The PHP smoke test renders the German and English templates with local assets. A full host integration test additionally requires the Admin navigation sources, the final deployment's asset publication, and the actual ILIAS runtime.

## Data protection and accessibility

See `PRIVACY.md`. The game does not create profiles, store scores persistently, call third-party APIs, or collect identifiers. Its score and best score exist only in the open page's JavaScript memory. The operator remains responsible for the host's HTTP logs and deployment-level legal assessment.

The interactive UI has keyboard and pointer controls, focus indications, text for colored cues, a training mode and reduced-motion styling. Test with the real host, mobile devices, screen readers, and assistive technology before production deployment. No WCAG certification is claimed.
