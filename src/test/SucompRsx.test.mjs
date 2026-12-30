import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import cpcbasic from "../../dist/cpcbasic.js";

const testDirectory = dirname(fileURLToPath(import.meta.url));

function loadExample(name) {
	const result = {};
	runInNewContext(readFileSync(resolve(testDirectory, "../../examples/test", name), "utf8"), {
		cpcBasic: {
			addItem: (_key, input) => { result.input = input; }
		}
	});
	return result;
}

function loadRsx() {
	const result = {};
	runInNewContext(readFileSync(resolve(testDirectory, "../../examples/test/testscn.rsx.js"), "utf8"), {
		cpcBasic: {
			addItem: () => { return undefined; },
			addRsx: (_key, Constructor) => { result.rsx = new Constructor(); }
		}
	});
	return result.rsx;
}

function loadPayload() {
	const result = {};
	runInNewContext(readFileSync(resolve(testDirectory, "../../examples/test/testscn1.scn.js"), "utf8"), {
		cpcBasic: {
			addItem: (_key, input) => { result.input = input; }
		}
	});
	return Buffer.from(result.input.slice(result.input.indexOf(",") + 1), "base64");
}

function device(data, base = 16384) {
	const memory = Buffer.alloc(65536);
	data.copy(memory, base);
	let writes = 0;
	return {
		memory,
		get writes() { return writes; },
		peek: (address) => memory[address],
		poke: (address, byte) => { memory[address] = byte; writes += 1; },
		vmInRangeRound: (address, min, max) => {
			assert.ok(Number.isFinite(address) && address >= min && address <= max);
			return Math.round(address);
		},
		vmComposeError: (error, code, info) => Object.assign(error, { message: info, code })
	};
}

const suunpack = loadRsx().getRsxCommands().suunpack;

test("SUUNPACK decodes the CARVER SCN into 25024 bytes", () => {
	const data = loadPayload(),
		vm = device(data);
	assert.equal(data.length, 23098);
	suunpack.call(vm, 16384, data.length, 32768);
	const output = vm.memory.subarray(32768, 32768 + 25024);
	assert.equal(output.length, 25024);
	assert.equal(Array.from(output).reduce((sum, byte) => (sum + byte) % 65536, 0), 58889);
});

test("SUUNPACK supports compressed fills and in-place decoding", () => {
	const data = Buffer.concat([
		Buffer.from("MJH"),
		Buffer.from([16, 0]),
		Buffer.from([1, 5, 0xaa]),
		...Array.from({ length: 11 }, (_, index) => Buffer.from([index + 20]))
	]);
	const vm = device(data);
	suunpack.call(vm, 16384, data.length);
	assert.deepEqual(vm.memory.subarray(16384, 16400), Buffer.concat([
		Buffer.alloc(5, 0xaa),
		Buffer.from(Array.from({ length: 11 }, (_, index) => index + 20))
	]));
});

test("SUUNPACK rejects malformed and out-of-range input", () => {
	const vm = device(Buffer.from("MJH\x03\x00"));
	assert.throws(() => suunpack.call(vm, 16384, 5, 32768), /Truncated Sucomp chunk/);

	const truncated = device(Buffer.alloc(65536 - 16384), 16384);
	assert.throws(() => suunpack.call(truncated, 16384, 49153), /Source exceeds RAM/);
});

test("BASIC implementation decodes the complete CARVER payload", () => {
	const example = loadExample("testscn.js"),
		data = loadPayload(),
		decoder = example.input.implementations.find((implementation) => implementation.id === "basic").source,
		source = [
			"100 base=&4000:target=base:finishout=target+25024",
			"110 GOSUB 1010",
			"120 END",
			decoder.slice(decoder.indexOf("1000 REM"))
		].join("\n"),
		machine = cpcbasic.compile(source.trim()).createHeadlessMachine();
	for (let index = 0; index < data.length; index += 1) {
		machine.vm.poke(16384 + index, data[index]);
	}
	const result = machine.run({ maxSteps: 1000000 });
	assert.equal(result.reason, "stopped");
	const output = Buffer.from(Array.from({ length: 25024 }, (_, index) => machine.vm.peek(16384 + index)));
	assert.equal(output.length, 25024);
	assert.equal(output.reduce((sum, byte) => (sum + byte) % 65536, 0), 58889);
});
