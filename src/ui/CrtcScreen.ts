import type { CrtcDisplay } from "../Interfaces";

const bytesPerRow = 80;
const bytesPerRasterBank = 0x800;
const visibleBytesPerRasterBank = bytesPerRow * 25;

export function storeCrtcPaddingByte(screenMemory: Uint8Array, addr: number, byte: number): boolean {
	const bankAddress = addr & (bytesPerRasterBank - 1); // eslint-disable-line no-bitwise

	if (bankAddress < visibleBytesPerRasterBank) {
		return false;
	}

	screenMemory[addr & 0x3fff] = byte; // eslint-disable-line no-bitwise
	return true;
}

function getPixelFromByte(byte: number, pixel: number, mode: number): number {
	/* eslint-disable no-bitwise */
	if (mode === 0) {
		const firstBit = pixel < 4 ? 1 : 0;

		return (((byte >> firstBit) & 1) << 3) | (((byte >> (firstBit + 4)) & 1) << 2) |
			(((byte >> (firstBit + 2)) & 1) << 1) | ((byte >> (firstBit + 6)) & 1);
	}
	if (mode === 1) {
		const pixelPair = pixel >> 1;

		return (((byte >> (3 - pixelPair)) & 1) << 1) | ((byte >> (7 - pixelPair)) & 1);
	}
	if (mode === 2) {
		return (byte >> (7 - pixel)) & 1;
	}
	/* eslint-enable no-bitwise */
	return 0;
}

export function getCrtcByteAddress(memoryAddress: number, raster: number, byte: number): number {
	/* eslint-disable no-bitwise */
	return ((memoryAddress & 0x3000) << 2) | ((raster & 7) << 11) | ((memoryAddress & 0x03ff) << 1) | byte;
	/* eslint-enable no-bitwise */
}

export function copyScreenWithCrtcDisplay(
	data32: Uint32Array,
	pen2Color32: Uint32Array,
	display: CrtcDisplay,
	mode: number,
	readByte: (addr: number) => number
): void {
	if (mode < 0 || mode > 2) {
		throw new RangeError("CRTC overscan requires CPC mode 0, 1 or 2");
	}
	const width = display.columns * 16;

	for (let row = 0; row < display.rows; row += 1) {
		for (let raster = 0; raster < display.rasters; raster += 1) {
			const destY = (row * display.rasters + raster) * 2;

			for (let byteColumn = 0; byteColumn < display.columns * 2; byteColumn += 1) {
				const memoryAddress = (display.startAddress + row * display.columns + Math.floor(byteColumn / 2)) & 0x3fff, // eslint-disable-line no-bitwise
					value = readByte(getCrtcByteAddress(memoryAddress, raster, byteColumn % 2)),
					dest = destY * width + byteColumn * 8;

				for (let pixel = 0; pixel < 8; pixel += 1) {
					const color = pen2Color32[getPixelFromByte(value, pixel, mode)];

					data32[dest + pixel] = color;
					data32[dest + pixel + width] = color;
				}
			}
		}
	}
}

export function copyScreenWithCrtcOffset(
	dataset8: Uint8Array,
	data32: Uint32Array,
	pen2Color32: Uint32Array,
	screenMemory: Uint8Array,
	width: number,
	height: number,
	pixelHeight: number,
	mode: number,
	offset: number
): void {
	const screenLines = Math.floor(height / pixelHeight),
		byteColumns = width / 8;

	/* eslint-disable no-bitwise */
	for (let screenLine = 0; screenLine < screenLines; screenLine += 1) {
		const rasterBank = screenLine % 8,
			row = Math.floor(screenLine / 8),
			destY = screenLine * pixelHeight;

		for (let byteColumn = 0; byteColumn < byteColumns; byteColumn += 1) {
			const sourceAddress = (offset + row * bytesPerRow + byteColumn) & (bytesPerRasterBank - 1),
				sourceX = (sourceAddress % bytesPerRow) * 8,
				sourceRow = Math.floor(sourceAddress / bytesPerRow),
				sourceY = (sourceRow * 8 + rasterBank) * pixelHeight,
				destBase = destY * width + byteColumn * 8,
				sourceBase = sourceY * width + sourceX,
				isPadding = sourceAddress >= visibleBytesPerRasterBank,
				paddingByte = isPadding ? screenMemory[rasterBank * bytesPerRasterBank + sourceAddress] : 0;

			for (let pixel = 0; pixel < 8; pixel += 1) {
				const pen = isPadding ? getPixelFromByte(paddingByte, pixel, mode) : dataset8[sourceBase + pixel],
					color = pen2Color32[pen];

				for (let rowOffset = 0; rowOffset < pixelHeight; rowOffset += 1) {
					data32[destBase + pixel + rowOffset * width] = color;
				}
			}
		}
	}
	/* eslint-enable no-bitwise */
}
