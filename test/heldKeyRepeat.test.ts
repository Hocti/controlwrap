// A key the app owns stays the app's for as long as it is held.
//
// The browser auto-repeats a held key as further `keydown`s, and each of them carries the same
// default action as the first. Stopping only the first Tab left the repeats to the browser: hold
// Tab to flick through tabs and the document's focus walked off into the page.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ControlWrap } from '../src/index';

const requirement = {
	direction: { dpad: true, analog: 0 },
	button: ['attack', 'jump'],
	ui_pair: { confirm: 'attack', cancel: 'jump' },
};

const down = (code: string, repeat: boolean) => {
	const event = new KeyboardEvent('keydown', { code, repeat, cancelable: true });
	window.dispatchEvent(event);
	return event;
};

describe('a held key the app owns', () => {
	let cw: ControlWrap;

	beforeEach(() => {
		cw = ControlWrap.getInstance();
		cw.wrappedInit({
			requirement,
			defaultGamePadmapping: { attack: 'a', jump: 'b' },
			defaultKeyboardmappings: [
				{ up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', attack: 'KeyF', jump: 'KeyG' },
			],
		});
	});

	afterEach(() => {
		cw.dispose();
	});

	it('keeps the browser off every repeat of it, not only the first press', () => {
		expect(down('Tab', false).defaultPrevented).toBe(true);
		expect(down('Tab', true).defaultPrevented).toBe(true);
	});

	it('still reads a repeat as the same press, and leaves other keys to the browser', () => {
		down('Tab', false);
		down('Tab', true);
		expect(cw.update().ui.ui_tap.filter((name) => name === 'nextTab')).toHaveLength(1);
		expect(down('KeyQ', true).defaultPrevented).toBe(false);
	});
});
