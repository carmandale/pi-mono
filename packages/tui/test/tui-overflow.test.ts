import assert from "node:assert";
import { describe, it } from "node:test";
import type { Terminal } from "../src/terminal.js";
import type { Component } from "../src/tui.js";
import { TUI } from "../src/tui.js";
import { visibleWidth } from "../src/utils.js";

class LongLineComponent implements Component {
	invalidate(): void {}

	render(width: number): string[] {
		return ["x".repeat(width * 4)];
	}
}

class MockTerminal implements Terminal {
	constructor(
		private readonly _columns: number,
		private readonly _rows: number,
	) {}

	start(_onInput: (data: string) => void, _onResize: () => void): void {}

	stop(): void {}

	write(_data: string): void {}

	get columns(): number {
		return this._columns;
	}

	get rows(): number {
		return this._rows;
	}

	moveBy(): void {}

	hideCursor(): void {}

	showCursor(): void {}

	clearLine(): void {}

	clearFromCursor(): void {}

	clearScreen(): void {}
}

describe("TUI overflow handling", () => {
	it("wraps long lines without throwing", async () => {
		const terminal = new MockTerminal(20, 5);
		const tui = new TUI(terminal);
		tui.addChild(new LongLineComponent());

		// Trigger initial render
		tui.start();
		await new Promise((resolve) => setImmediate(resolve));

		const internal = tui as unknown as { previousLines: string[] };
		assert.ok(internal.previousLines.length > 1);
		for (const line of internal.previousLines) {
			assert.ok(visibleWidth(line) <= terminal.columns);
		}

		tui.stop();
	});
});
