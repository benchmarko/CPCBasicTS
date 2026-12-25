/* globals cpcBasic */

"use strict";

cpcBasic.addItem("", "");

cpcBasic.addRsx("", function () {
	return {
		getRsxCommands: function () {
			return {
				unpack: function (address) {
					const fail = (message) => {
						throw this.vmComposeError(Error(), 5, "|UNPACK: " + message);
					};
					if (arguments.length !== 1) {
						fail("Expected one address");
					}
					const base = this.vmInRangeRound(address, 0, 65535, "|UNPACK");

					if (base + 7 > 65536) {
						fail("Header exceeds RAM");
					}
					if (this.peek(base) !== 77 || this.peek(base + 1) !== 86) {
						fail("Not an MV compressed file");
					}
					const lowSize = this.peek(base + 2),
						highSize = this.peek(base + 3),
						lowPacked = this.peek(base + 4),
						highPacked = this.peek(base + 5),
						size = lowSize + 256 * highSize,
						packed = lowPacked + 256 * highPacked;

					if ((lowSize + highSize + lowPacked + highPacked) % 256 !== this.peek(base + 6)) {
						fail("Bad MV header checksum");
					}
					if (!size || !packed || base + size > 65536 || base + 7 + packed > 65536) {
						fail("Invalid lengths or data exceeds RAM");
					}
					// Decode separately so overlapping input is safe and invalid streams leave RAM unchanged.
					const input = Uint8Array.from({ length: packed }, (_, index) => this.peek(base + 7 + index)),
						output = new Uint8Array(size);
					let source = 0,
						destination = 0;
					const read = () => {
						if (source >= input.length) {
							fail("Truncated compressed stream");
						}
						return input[source++];
					};

					while (destination < size) {
						const flags = read();

						for (let bit = 0; bit < 8 && destination < size; bit += 1) {
							if ((flags >> bit) & 1) {
								output[destination++] = read();
							} else {
								const low = read(),
									high = read(),
									distance = low + 256 * (high >> 4) + 1,
									count = (high & 15) + 3;

								if (distance > destination || destination + count > size) {
									fail("Invalid back-reference");
								}
								for (let index = 0; index < count; index += 1) {
									output[destination] = output[destination - distance];
									destination += 1;
								}
							}
						}
					}
					if (source !== input.length) {
						fail("Unused compressed bytes");
					}
					for (let index = 0; index < output.length; index += 1) {
						this.poke(base + index, output[index]);
					}
				}
			};
		}
	};
});
