// ZipFileWriter.ts - ZIP archive writing

import { calculateCrc32 } from "./ZipFormat";

export type ZipCompressionMethod = "store" | "deflate";

interface ZipEntry {
	name: Uint8Array;
	data: Uint8Array;
}

const maximumUint16 = 0xFFFF;
const maximumUint32 = 0xFFFFFFFF;
const utf8Flag = 0x0800;

export class ZipFileWriter {
	private readonly entries: ZipEntry[] = [];
	private readonly names = new Set<string>();

	constructor(private readonly compressionMethod: ZipCompressionMethod = "store") {}

	addFile(name: string, data: Uint8Array): this {
		if (!name) {
			throw new Error("Zip: File name cannot be empty");
		}
		if (this.names.has(name)) {
			throw new Error(`Zip: Duplicate file name: ${name}`);
		}
		const encodedName = new TextEncoder().encode(name);
		if (encodedName.length > maximumUint16) {
			throw new Error(`Zip: File name is too long: ${name}`);
		}
		if (data.length > maximumUint32) {
			throw new Error(`Zip: File is too large: ${name}`);
		}
		this.names.add(name);
		this.entries.push({ name: encodedName, data: data.slice() });
		return this;
	}

	async generate(): Promise<Uint8Array> {
		if (this.entries.length > maximumUint16) {
			throw new Error("Zip: Too many entries for a classic ZIP archive");
		}
		const localParts: Uint8Array[] = [];
		const directoryParts: Uint8Array[] = [];
		const now = new Date();
		const year = Math.min(Math.max(now.getFullYear(), 1980), 2107);
		const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
		const dosDate = ((year - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
		let localOffset = 0;

		for (const entry of this.entries) {
			const compressedData = this.compressionMethod === "deflate"
				? await ZipFileWriter.deflate(entry.data) : entry.data;
			const crc = calculateCrc32(entry.data);
			const localHeader = new Uint8Array(30);
			const localView = new DataView(localHeader.buffer);
			localView.setUint32(0, 0x04034B50, true);
			localView.setUint16(4, 20, true);
			localView.setUint16(6, utf8Flag, true);
			localView.setUint16(8, this.compressionMethod === "deflate" ? 8 : 0, true);
			localView.setUint16(10, dosTime, true);
			localView.setUint16(12, dosDate, true);
			localView.setUint32(14, crc, true);
			localView.setUint32(18, compressedData.length, true);
			localView.setUint32(22, entry.data.length, true);
			localView.setUint16(26, entry.name.length, true);

			const directoryHeader = new Uint8Array(46);
			const directoryView = new DataView(directoryHeader.buffer);
			directoryView.setUint32(0, 0x02014B50, true);
			directoryView.setUint16(4, 20, true);
			directoryView.setUint16(6, 20, true);
			directoryView.setUint16(8, utf8Flag, true);
			directoryView.setUint16(10, this.compressionMethod === "deflate" ? 8 : 0, true);
			directoryView.setUint16(12, dosTime, true);
			directoryView.setUint16(14, dosDate, true);
			directoryView.setUint32(16, crc, true);
			directoryView.setUint32(20, compressedData.length, true);
			directoryView.setUint32(24, entry.data.length, true);
			directoryView.setUint16(28, entry.name.length, true);
			directoryView.setUint32(42, localOffset, true);

			localParts.push(localHeader, entry.name, compressedData);
			directoryParts.push(directoryHeader, entry.name);
			localOffset += localHeader.length + entry.name.length + compressedData.length;
		}

		const directoryOffset = localOffset;
		const directorySize = directoryParts.reduce((size, part) => size + part.length, 0);
		const end = new Uint8Array(22);
		const endView = new DataView(end.buffer);
		endView.setUint32(0, 0x06054B50, true);
		endView.setUint16(8, this.entries.length, true);
		endView.setUint16(10, this.entries.length, true);
		endView.setUint32(12, directorySize, true);
		endView.setUint32(16, directoryOffset, true);

		return ZipFileWriter.concat(localParts, directoryParts, [end]);
	}

	private static async deflate(data: Uint8Array): Promise<Uint8Array> {
		if (typeof CompressionStream === "undefined") {
			throw new Error("Zip: Raw DEFLATE compression is not available in this runtime");
		}
		try {
			const input = new Uint8Array(data.length);
			input.set(data);
			const stream = new Blob([input.buffer]).stream().pipeThrough(
				new CompressionStream("deflate-raw")
			);
			return new Uint8Array(await new Response(stream).arrayBuffer());
		} catch (error) {
			const wrapped = new Error("Zip: Raw DEFLATE compression failed");
			(wrapped as Error & { cause: unknown }).cause = error;
			throw wrapped;
		}
	}

	private static concat(...groups: Uint8Array[][]): Uint8Array {
		const parts = groups.flat();
		const length = parts.reduce((size, part) => size + part.length, 0);
		const out = new Uint8Array(length);
		let offset = 0;
		for (const part of parts) {
			out.set(part, offset);
			offset += part.length;
		}
		return out;
	}
}
