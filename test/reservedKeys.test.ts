import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ControlWrap } from '../src/index';

const down = (code: string) => window.dispatchEvent(new KeyboardEvent('keydown', { code }));

describe('a key the game keeps for itself', () => {
	let cw: ControlWrap;

	beforeEach(() => {
		cw = ControlWrap.getInstance();
		cw.wrappedInit({
			requirement: {
				direction: { dpad: true, analog: 0 },
				button: ['attack', 'jump'],
				ui_optional: ['nextTab'],
				ui_pair: { confirm: 'attack', cancel: 'jump' },
			},
			defaultGamePadmapping: { attack: 'a', jump: 'b' },
			defaultKeyboardmappings: [
				{ up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', attack: 'KeyF', jump: 'KeyG', nextTab: 'Tab' },
				{ up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', attack: 'KeyO', jump: 'KeyP', nextTab: 'Tab' },
			],
			preserveNavKeys: false,
			reservedKeys: ['Tab'],
		});
	});

	afterEach(() => cw.dispose());

	it('is passed over by a rebind, which goes on waiting', async () => {
		const listen = cw.listenKeyFromControllerIndex(0);
		down('Tab');
		down('KeyX');
		expect(await listen).toBe('KeyX');
	});

	it('is refused to every seat, and left to the button it ships on', () => {
		for (const seat of [0, 1]) {
			expect(cw.setMapping(seat, 'attack', 'Tab')).toBe(false);
			expect(cw.checkMapping(seat, 'nextTab', 'Tab')).toBe(true);
			expect(cw.getAllMapping(seat)!.nextTab).toBe('Tab');
		}
	});
});
