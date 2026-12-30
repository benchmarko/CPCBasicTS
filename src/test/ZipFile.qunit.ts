// ZipFile.qunit.ts - QUnit tests for CPCBasic ZipFile
//

import { Utils } from "../Utils";
import { ZipFile } from "../ZipFile";
import { ZipFileWriter } from "../ZipFileWriter";
import { TestHelper, TestsType, AllTestsType, ResultType } from "./TestHelper";

import { TestNodeUtils } from "./TestNodeUtils";
import { TestUiUtils } from "./TestUiUtils";

QUnit.dump.maxDepth = 10;

async function assertZipRejects(assert: Assert, promise: Promise<unknown>, pattern: RegExp, message: string): Promise<void> {
	try {
		await promise;
		assert.ok(false, message);
	} catch (error) {
		assert.ok(pattern.test(String(error)), message);
	}
}

QUnit.module("ZipFile: Tests", function (hooks) {
	// examples store.zip and deflate.zip taken from https://github.com/bower/decompress-zip/tree/master/test/assets/file-mode-pack
	// deflate example created by: Controller.exportAsBase64("deflate.zip.xxx")
	const allTests: AllTestsType = {
		store: {
			"CPCBasic;B;0;404;;base64,UEsDBAoAAAAAAGyFJkYAAAAAAAAAAAAAAAAFAAAAZGlyMS9QSwMECgAAAAAAbIUmRgAAAAAAAAAAAAAAAAUAAABkaXIyL1BLAwQUAAgAAABshSZGAAAAAAAAAAAAAAAABQAAAGZpbGUxYWJjUEsHCMJBJDUDAAAAAwAAAFBLAwQUAAgAAABshSZGAAAAAAAAAAAAAAAABQAAAGZpbGUyeHl6UEsHCGe6jusDAAAAAwAAAFBLAQItAwoAAAAAAGyFJkYAAAAAAAAAAAAAAAAFAAAAAAAAAAAAEADtAQAAAABkaXIxL1BLAQItAwoAAAAAAGyFJkYAAAAAAAAAAAAAAAAFAAAAAAAAAAAAEADJASMAAABkaXIyL1BLAQItAxQACAAAAGyFJkbCQSQ1AwAAAAMAAAAFAAAAAAAAAAAAIADtgUYAAABmaWxlMVBLAQItAxQACAAAAGyFJkZnuo7rAwAAAAMAAAAFAAAAAAAAAAAAIADJgXwAAABmaWxlMlBLBQYAAAAABAAEAMwAAACyAAAAAAA=": "file1=abc,file2=xyz"
		},
		deflate: {
			"CPCBasic;B;0;408;;base64,UEsDBAoAAAAAAGyFJkYAAAAAAAAAAAAAAAAFAAAAZGlyMS9QSwMECgAAAAAAbIUmRgAAAAAAAAAAAAAAAAUAAABkaXIyL1BLAwQUAAgACABshSZGAAAAAAAAAAAAAAAABQAAAGZpbGUxS0xKBgBQSwcIwkEkNQUAAAADAAAAUEsDBBQACAAIAGyFJkYAAAAAAAAAAAAAAAAFAAAAZmlsZTKrqKwCAFBLBwhnuo7rBQAAAAMAAABQSwECLQMKAAAAAABshSZGAAAAAAAAAAAAAAAABQAAAAAAAAAAABAA7QEAAAAAZGlyMS9QSwECLQMKAAAAAABshSZGAAAAAAAAAAAAAAAABQAAAAAAAAAAABAAyQEjAAAAZGlyMi9QSwECLQMUAAgACABshSZGwkEkNQUAAAADAAAABQAAAAAAAAAAACAA7YFGAAAAZmlsZTFQSwECLQMUAAgACABshSZGZ7qO6wUAAAADAAAABQAAAAAAAAAAACAAyYF+AAAAZmlsZTJQSwUGAAAAAAQABADMAAAAtgAAAAAA": "file1=abc,file2=xyz"
		}
	};


	async function fnExtractZipFiles(zip: ZipFile) {
		const result: string[] = [];

		if (zip) {
			const zipDirectory = zip.getZipDirectory(),
				entries = Object.keys(zipDirectory);

			for (let i = 0; i < entries.length; i += 1) {
				const name = entries[i];
				if (zipDirectory[name].isDirectory) {
					continue;
				}
				const data = await zip.readData(name);

				if (data) {
					result.push(name + "=" + data);
				}
			}
		}
		return result.join(",");
	}

	async function runTestsFor(category: string, tests: TestsType, assert?: Assert, results?: ResultType) {
		for (const [key, expected] of Object.entries(tests)) {
			const parts = Utils.split2(key, ","),
				meta = parts[0],
				atobFn = TestNodeUtils.isNodeRuntime() ? TestNodeUtils.atob : TestUiUtils.atob,
				data = atobFn(parts[1]), // decode base64
				zip = new ZipFile({
					data: Utils.string2Uint8Array(data),
					zipName: "name"
				});
			let result: string;

			try {
				result = await fnExtractZipFiles(zip);
			} catch (e) {
				Utils.console.error(e);
				result = String(e);
			}

			if (results) {
				results[category].push(TestHelper.stringInQuotes(key) + ": " + TestHelper.stringInQuotes(result));
			}

			if (assert) {
				assert.strictEqual(result, expected, meta);
			}
		}
	}

	TestHelper.generateAllTests(allTests, runTestsFor, hooks);

	QUnit.test("writer", async function (assert) {
		for (const mode of ["store", "deflate"] as const) {
			const data = new TextEncoder().encode("CPCBasic");
			const archiveData = await new ZipFileWriter(mode).addFile("test.txt", data).generate();
			const zip = new ZipFile({
				data: archiveData,
				zipName: "writer.zip"
			});
			assert.strictEqual(await zip.readData("test.txt"), "CPCBasic", mode);
		}
	});

	QUnit.test("traditional encryption", async function (assert) {
		const encoded = "UEsDBAoACQAAAKcIml1YJrP/FAAAAAgAAAAIABwAdGVzdC50eHRVVAkAA7oEL2u6BC9rdXgLAAEE6AMAAAToAwAAF4tGS/MHv3AgrAz8VTaZyaL+8vdQSwcIWCaz/xQAAAAIAAAAUEsBAh4DCgAJAAAApwiaXVgms/8UAAAACAAAAAgAGAAAAAAAAQAAALSBAAAAAHRlc3QudHh0VVQFAAO6BC9rdXgLAAEE6AMAAAToAwAAUEsFBgAAAAABAAEATgAAAGYAAAAAAA==";
		const atobFn = TestNodeUtils.isNodeRuntime() ? TestNodeUtils.atob : TestUiUtils.atob;
		const zip = new ZipFile({
			data: Utils.string2Uint8Array(atobFn(encoded)),
			zipName: "encrypted.zip"
		});
		assert.strictEqual(await zip.readData("test.txt", "password"), "CPCBasic");

		await assertZipRejects(assert, zip.readData("test.txt"), /Password required/, "encrypted entry requires a password");
		await assertZipRejects(assert, zip.readData("test.txt", "wrong"), /password did not match/i, "wrong password is rejected");
	});

	for (const mode of ["store", "deflate"] as const) {
		QUnit.test(`round trip ${mode} with UTF-8 name and slice`, async function (assert) {
			const filename = "folder/café.txt";
			const original = new TextEncoder().encode("ZIP reader payload ".repeat(30));
			const archive = await new ZipFileWriter(mode)
				.addFile(filename, original)
				.generate();
			const backing = new Uint8Array(archive.length + 12);
			backing.set(archive, 5);
			const zipData = backing.subarray(5, 5 + archive.length);
			const zip = new ZipFile({
				data: zipData,
				zipName: "round-trip.zip"
			});
			const directory = zip.getZipDirectory();

			assert.ok(ZipFile.isProbablyZipFile(zipData), "recognizes a ZIP archive");
			assert.deepEqual(Object.keys(directory), [filename], "lists UTF-8 entry");
			assert.strictEqual(directory[filename].compressionMethod, mode === "deflate" ? 8 : 0, "uses requested compression");
			assert.strictEqual(directory[filename].isDirectory, false, "entry is a file");
			assert.deepEqual(await zip.readBinaryData(filename), original, "returns original bytes");
		});
	}

	QUnit.test("empty ZIP and missing entry", async function (assert) {
		const archive = await new ZipFileWriter().generate();
		const zip = new ZipFile({
			data: archive,
			zipName: "empty.zip"
		});

		assert.deepEqual(zip.getZipDirectory(), {}, "empty archive has no entries");
		assert.notOk(ZipFile.isProbablyZipFile(new Uint8Array()), "empty data is not a ZIP archive");
		await assertZipRejects(assert, zip.readData("missing.txt"), /File does not exist/, "missing entry is rejected");
	});

	QUnit.test("CRC mismatch is rejected", async function (assert) {
		const original = new TextEncoder().encode("original");
		const archive = await new ZipFileWriter("store")
			.addFile("corrupt.txt", original)
			.generate();
		const corrupted = archive.slice();
		const view = new DataView(corrupted.buffer);
		const cdfhOffset = view.getUint32(corrupted.length - 22 + 16, true);
		const localOffset = view.getUint32(cdfhOffset + 42, true);
		const nameLength = view.getUint16(localOffset + 26, true);
		const extraLength = view.getUint16(localOffset + 28, true);
		corrupted[localOffset + 30 + nameLength + extraLength] ^= 1;

		const zip = new ZipFile({
			data: corrupted,
			zipName: "corrupt.zip"
		});
		await assertZipRejects(assert, zip.readData("corrupt.txt"), /CRC-32 mismatch/, "corrupted payload is rejected");
	});

	QUnit.test("duplicate writer filenames are rejected", function (assert) {
		const writer = new ZipFileWriter();
		writer.addFile("same.txt", new Uint8Array());
		assert.throws(
			() => writer.addFile("same.txt", new Uint8Array()),
			/Duplicate file name/,
			"duplicate names are rejected"
		);
	});
});

// end
