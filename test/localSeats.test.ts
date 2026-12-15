// A local player is a controller seat: K1–K4 for the keyboard seats in use, G1–G4 for the pads
// connected, each named Keyboard1… / Gamepad1… until renamed.
import { describe, it, expect, afterEach } from 'vitest';
import { ControlWrap, ControllerId } from '../src/index';
import { localSeats, localSeatOf } from '../src/useful/localSeats';

function stub(keyboards: number, pads: number[]) {
	const cw = ControlWrap.getInstance() as unknown as Record<string, unknown>;
	cw.getPlayerCountFromKeyboard = () => keyboards;
	cw.getIndexs = () => [...Array.from({ length: keyboards }, (_, k) => k), ...pads];
}

describe('local seats', () => {
	afterEach(() => {
		const cw = ControlWrap.getInstance() as unknown as Record<string, unknown>;
		delete cw.getPlayerCountFromKeyboard;
		delete cw.getIndexs;
	});

	it('lists only the keyboard seats in use and the pads connected', () => {
		stub(2, [ControllerId.GAMEPAD_1]);
		expect(localSeats().map((s) => [s.code, s.defaultName])).toEqual([
			['K1', 'Keyboard1'],
			['K2', 'Keyboard2'],
			['G1', 'Gamepad1'],
		]);
	});

	it('numbers pads by connection order, and gives each code a fixed slot', () => {
		stub(1, [ControllerId.GAMEPAD_3, ControllerId.GAMEPAD_2]);
		expect(localSeatOf(ControllerId.GAMEPAD_3)).toMatchObject({ code: 'G1', slot: 4 });
		expect(localSeatOf(ControllerId.GAMEPAD_2)).toMatchObject({ code: 'G2', slot: 5 });
		expect(localSeatOf(ControllerId.KEYBOARD_1)).toMatchObject({ code: 'K1', slot: 0 });
	});

	it('is no seat for a keyboard past the player count, an absent pad or a touch pad', () => {
		stub(1, [ControllerId.GAMEPAD_1]);
		expect(localSeatOf(ControllerId.KEYBOARD_2)).toBeUndefined();
		expect(localSeatOf(ControllerId.GAMEPAD_2)).toBeUndefined();
		expect(localSeatOf(ControllerId.VIRTUAL)).toBeUndefined();
	});
});
