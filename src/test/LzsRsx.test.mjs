import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import cpcbasic from "../../dist/cpcbasic.js";

const { compile } = cpcbasic,
	testDirectory = dirname(fileURLToPath(import.meta.url));

function loadExample(name) {
	const result = {};
	runInNewContext(readFileSync(resolve(testDirectory, "../../examples/test", name), "utf8"), {
		cpcBasic: {
			addItem: (_key, input) => { result.input = input; },
			addRsx: (_key, Constructor) => { result.rsx = new Constructor(); }
		}
	});
	return result;
}

function loadFixture(name) {
	const result = {};
	runInNewContext(readFileSync(resolve(testDirectory, "fixtures", name), "utf8"), {
		cpcBasic: {
			addRsx: (_key, Constructor) => { result.rsx = new Constructor(); }
		}
	});
	return result;
}

function readFixture(name) {
	return readFileSync(resolve(testDirectory, "fixtures", name), "utf8");
}

const rsx = loadFixture("testlzs.rsx.js").rsx,
	unpack = rsx.getRsxCommands().unpack;

function payload(bytes, size) {
	const data = Buffer.alloc(7 + bytes.length);
	data.write("MV");
	data.writeUInt16LE(size, 2);
	data.writeUInt16LE(bytes.length, 4);
	data[6] = (data[2] + data[3] + data[4] + data[5]) % 256;
	Buffer.from(bytes).copy(data, 7);
	return data;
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

function runProgram(source, data, useRsx) {
	// The deterministic harness has no host file loader. Inject its LOAD callback
	// and register the test RSX implementation for the RSX fixture.
	const machine = compile(source.trim()).createHeadlessMachine();
	const pending = machine.run();
	assert.equal(pending.vmReason, "fileLoad");
	const vm = machine.vm;
	vm.vmGetInFileObject().fnFileCallback(data.toString("latin1"), { typeString: "B", start: 16384, length: data.length });
	if (useRsx) { vm.vmRegisterRsx(rsx, false); }
	vm.vmStop("", 0, true);
	let result;
	do { result = machine.run({ maxSteps: 1000000 }); } while (result.reason === "budget");
	assert.equal(result.reason, "stopped", machine.getOutput() + String(result.error ?? ""));
	assert.match(machine.getOutput(), /checksum:\s+15151/);
	return Buffer.from(Array.from({ length: 25024 }, (_, index) => vm.peek(16384 + index)));
}

test("JS RSX and BASIC decompress every image byte identically", () => {
	const stored = loadExample("testlzs1.lcn.js").input,
		data = Buffer.from(stored.slice(stored.indexOf(",") + 1), "base64"),
		basic = runProgram(readFixture("testlzs.basic.bas"), data, false),
		js = runProgram(readFixture("testlzs.rsx.bas"), data, true);
	assert.deepEqual(js, basic);
});

test("UNPACK supports overlapping references and an output larger than its source", () => {
	const vm = device(payload([1, 65, 0, 15], 19));
	unpack.call(vm, 16384);
	assert.deepEqual(vm.memory.subarray(16384, 16403), Buffer.alloc(19, 65));
});

test("UNPACK rejects malformed streams without modifying RAM", () => {
	const badChecksum = payload([1, 65, 0, 15], 19);
	badChecksum[6] ^= 1;
	for (const [data, message] of [
		[badChecksum, /header checksum/],
		[payload([0, 0, 15], 19), /back-reference/],
		[payload([1, 65, 0, 15], 18), /back-reference/],
		[payload([1, 65, 0], 19), /Truncated/],
		[payload([1, 65, 0, 15, 0], 19), /Unused/]
	]) {
		const vm = device(data), before = Buffer.from(vm.memory);
		assert.throws(() => unpack.call(vm, 16384), message);
		assert.equal(vm.writes, 0);
		assert.deepEqual(vm.memory, before);
	}
});

test("UNPACK rejects invalid parameter counts and RAM boundaries", () => {
	const vm = device(payload([1, 65, 0, 15], 19), 65520);
	assert.throws(() => unpack.call(vm), /one address/);
	assert.throws(() => unpack.call(vm, 16384, 1), /one address/);
	assert.throws(() => unpack.call(vm, 65530), /Header exceeds/);
	assert.throws(() => unpack.call(vm, 65520), /exceeds RAM/);
	assert.equal(vm.writes, 0);
});
