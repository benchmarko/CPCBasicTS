import { copyScreenWithCrtcOffset, storeCrtcPaddingByte } from "../ui/CrtcScreen";

QUnit.module("CrtcScreen");

QUnit.test("CRTC offsets follow byte addresses across screen rows", (assert) => {
	const width = 640,
		height = 400,
		pixelHeight = 2,
		dataset8 = new Uint8Array(width * height),
		data32 = new Uint32Array(width * height),
		pen2Color32 = new Uint32Array(16),
		screenMemory = new Uint8Array(0x4000);

	for (let pen = 0; pen < pen2Color32.length; pen += 1) {
		pen2Color32[pen] = pen + 100;
	}

	for (let screenLine = 0; screenLine < height / pixelHeight; screenLine += 1) {
		const rasterBank = screenLine % 8,
			row = Math.floor(screenLine / 8),
			y = screenLine * pixelHeight;

		for (let byteColumn = 0; byteColumn < 80; byteColumn += 1) {
			const pen = (row * 5 + rasterBank * 3 + byteColumn) % 16;

			for (let rowOffset = 0; rowOffset < pixelHeight; rowOffset += 1) {
				dataset8.fill(pen, (y + rowOffset) * width + byteColumn * 8, (y + rowOffset) * width + (byteColumn + 1) * 8);
			}
		}
	}

	copyScreenWithCrtcOffset(dataset8, data32, pen2Color32, screenMemory, width, height, pixelHeight, 0, 2);

	assert.strictEqual(data32[0], 102, "first destination byte starts at source byte 2");
	assert.strictEqual(data32[624], 105, "source byte address 80 advances to the next CPC character row");
	assert.strictEqual(data32[width + 624], 105, "pixel-height replication is preserved");
});

QUnit.test("CRTC offsets render padding bytes and wrap within each raster bank", (assert) => {
	const width = 640,
		height = 400,
		pixelHeight = 2,
		dataset8 = new Uint8Array(width * height),
		data32 = new Uint32Array(width * height),
		pen2Color32 = new Uint32Array(2),
		screenMemory = new Uint8Array(0x4000);

	pen2Color32[1] = 1;
	dataset8.fill(1, 0, 8);
	dataset8.fill(1, 2 * width, 2 * width + 8);

	assert.true(storeCrtcPaddingByte(screenMemory, 0x7fe, 0x80), "stores the final visible-bank gap byte");
	assert.true(storeCrtcPaddingByte(screenMemory, 0x7ff, 0x01), "stores the last byte in a raster bank");
	assert.true(storeCrtcPaddingByte(screenMemory, 0x0ffe, 0x40), "stores padding for the next raster bank");
	assert.false(storeCrtcPaddingByte(screenMemory, 0x7cf, 0xff), "does not duplicate visible screen bytes");

	copyScreenWithCrtcOffset(dataset8, data32, pen2Color32, screenMemory, width, height, pixelHeight, 2, 2046);

	assert.strictEqual(data32[0], 1, "padding byte data is decoded at the left edge");
	assert.strictEqual(data32[1], 0, "padding byte pixels retain their encoded bit order");
	assert.strictEqual(data32[8], 0, "the next padding byte follows the first");
	assert.strictEqual(data32[15], 1, "the final pixel of the padding byte is decoded");
	assert.strictEqual(data32[16], 1, "the CRTC address wraps to the start of the same bank");
	assert.strictEqual(data32[2 * width], 0, "each raster bank reads its own padding memory");
	assert.strictEqual(data32[2 * width + 1], 1, "the next bank's padding byte is decoded independently");
});

QUnit.test("padding bytes are decoded in CPC mode 0", (assert) => {
	const width = 640,
		height = 400,
		pixelHeight = 2,
		dataset8 = new Uint8Array(width * height),
		data32 = new Uint32Array(width * height),
		pen2Color32 = new Uint32Array(16),
		screenMemory = new Uint8Array(0x4000);

	for (let pen = 0; pen < pen2Color32.length; pen += 1) {
		pen2Color32[pen] = pen + 100;
	}
	storeCrtcPaddingByte(screenMemory, 0x7fe, 0x80);

	copyScreenWithCrtcOffset(dataset8, data32, pen2Color32, screenMemory, width, height, pixelHeight, 0, 2046);

	assert.strictEqual(data32[0], 101, "mode 0's left pixel receives the high bit");
	assert.strictEqual(data32[3], 101, "mode 0 pixel width is preserved");
	assert.strictEqual(data32[4], 100, "mode 0's right pixel uses its own encoded bits");
	assert.strictEqual(data32[7], 100, "the byte still occupies eight screen pixels");
});
