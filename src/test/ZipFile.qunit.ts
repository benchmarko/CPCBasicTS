// ZipFile.qunit.ts - QUnit tests for CPCBasic ZipFile
//

import { Utils } from "../Utils";
import { ZipFile } from "../ZipFile";
import { ZipFileWriter } from "../ZipFileWriter";
import { TestHelper, TestsType, AllTestsType, ResultType } from "./TestHelper";

import { TestNodeUtils } from "./TestNodeUtils";
import { TestUiUtils } from "./TestUiUtils";

QUnit.dump.maxDepth = 10;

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
	});
});

// end
