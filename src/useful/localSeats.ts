// Who can play at this machine, and what each of them is called.
//
// A local player is a **controller seat**, not a join position: up to four keyboard seats (K1–K4,
// however many the player count is set to) and up to four gamepads (G1–G4, in the order they are
// connected) — eight people at most. A name belongs to the seat, so the person on the second pad
// is "Gamepad2" until they rename G2, whatever order anyone joined a match in. P1, P2… is a
// different thing: who pressed confirm first in *this* match.
import { ControllerId } from '../config';
import ControlWrap from '../inputs/ControlWrap';

export const MAX_KEYBOARD_SEATS = 4;
export const MAX_GAMEPAD_SEATS = 4;

export type LocalSeat = {
	controllerIndex: number;
	kind: 'keyboard' | 'gamepad';
	/** 1-based within its kind: K**2**, G**1**. */
	n: number;
	/** `K1`…`K4`, `G1`…`G4` — the short label, and the key a game stores a name under. */
	code: string;
	/** `Keyboard1`, `Gamepad1`: what the seat is called until its player renames it. */
	defaultName: string;
	/** 0–7, stable per code (K1–K4 = 0–3, G1–G4 = 4–7): a position to store a name at. */
	slot: number;
};

function seat(controllerIndex: number, kind: LocalSeat['kind'], n: number): LocalSeat {
	const keyboard = kind === 'keyboard';
	return {
		controllerIndex,
		kind,
		n,
		code: `${keyboard ? 'K' : 'G'}${n}`,
		defaultName: `${keyboard ? 'Keyboard' : 'Gamepad'}${n}`,
		slot: (keyboard ? 0 : MAX_KEYBOARD_SEATS) + n - 1,
	};
}

function connectedPads(): number[] {
	return ControlWrap.getInstance()
		.getIndexs()
		.filter((i) => ControllerId.isGamepad(i));
}

/**
 * The seat a controller is, or undefined for one that is not a seat here: a keyboard index past
 * the keyboard player count, a pad that is not connected, past the fourth pad, a touch pad.
 */
export function localSeatOf(controllerIndex: number): LocalSeat | undefined {
	const cw = ControlWrap.getInstance();
	if (ControllerId.isKeyboard(controllerIndex)) {
		const keyboards = Math.min(cw.getPlayerCountFromKeyboard(), MAX_KEYBOARD_SEATS);
		return controllerIndex < keyboards ? seat(controllerIndex, 'keyboard', controllerIndex + 1) : undefined;
	}
	if (ControllerId.isGamepad(controllerIndex)) {
		const n = connectedPads().indexOf(controllerIndex) + 1;
		return n >= 1 && n <= MAX_GAMEPAD_SEATS ? seat(controllerIndex, 'gamepad', n) : undefined;
	}
	return undefined;
}

/** Every seat at this machine right now: the keyboard seats in use, then each connected pad. */
export function localSeats(): LocalSeat[] {
	const keyboards = Math.min(ControlWrap.getInstance().getPlayerCountFromKeyboard(), MAX_KEYBOARD_SEATS);
	const pads = connectedPads().slice(0, MAX_GAMEPAD_SEATS);
	return [
		...Array.from({ length: keyboards }, (_, k) => seat(k, 'keyboard', k + 1)),
		...pads.map((index, k) => seat(index, 'gamepad', k + 1)),
	];
}
