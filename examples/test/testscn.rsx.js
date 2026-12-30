/* globals cpcBasic */

"use strict";

cpcBasic.addItem("", "");

cpcBasic.addRsx("", function () {
	return {
		getRsxCommands: function () {
			return {
				suunpack: function (address, sourceLength, destination) {
					const fail = (message) => {
						throw this.vmComposeError(Error(), 5, "|SUUNPACK: " + message);
					};
					if (arguments.length < 2 || arguments.length > 3) {
						fail("Expected source address, source length, and optional destination address");
					}
					const base = this.vmInRangeRound(address, 0, 65535, "|SUUNPACK"),
						packed = this.vmInRangeRound(sourceLength, 1, 65536, "|SUUNPACK"),
						target = arguments.length === 3
							? this.vmInRangeRound(destination, 0, 65535, "|SUUNPACK")
							: base;

					if (base + packed > 65536) {
						fail("Source exceeds RAM");
					}
					if (target > 65535) {
						fail("Destination exceeds RAM");
					}
					const input = Uint8Array.from({ length: packed }, (_, index) => this.peek(base + index)),
						output = [];
					let source = 0;

					while (source < input.length) {
						if (input[source] === 77 && input[source + 1] === 74 && input[source + 2] === 72) {
							if (source + 5 > input.length) {
								fail("Truncated Sucomp header");
							}
							const size = input[source + 3] + 256 * input[source + 4];
							source += 5;
							if (!size) {
								fail("Invalid Sucomp chunk size");
							}
							const start = output.length;
							while (output.length - start < size) {
								if (source >= input.length) {
									fail("Truncated Sucomp chunk");
								}
								const value = input[source++];
								if (value === 1) {
									if (source + 2 > input.length) {
										fail("Truncated Sucomp fill");
									}
									const count = input[source++],
										fill = input[source++];
									if (!count || output.length - start + count > size) {
										fail("Invalid Sucomp fill");
									}
									for (let index = 0; index < count; index += 1) {
										output.push(fill);
									}
								} else {
									output.push(value);
								}
							}
						} else {
							const count = Math.min(4096, input.length - source);
							for (let index = 0; index < count; index += 1) {
								output.push(input[source++]);
							}
						}
					}
					if (target + output.length > 65536) {
						fail("Destination exceeds RAM");
					}
					for (let index = 0; index < output.length; index += 1) {
						this.poke(target + index, output[index]);
					}
				}
			};
		}
	};
});
