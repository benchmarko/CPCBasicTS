// ZipFile.ts - ZIP file handling

import { calculateCrc32 } from "./ZipFormat";
import { ZipCrypto } from "./ZipCrypto";

export interface ZipFileOptions {
	data: Uint8Array;
	zipName: string;
}

export interface ZipDirectoryEntry {
	signature: number;
	version: number;
	flag: number;
	compressionMethod: number;
	modificationTime: number;
	modificationDate: number;
	crc: number;
	compressedSize: number;
	size: number;
	fileNameLength: number;
	extraFieldLength: number;
	fileCommentLength: number;
	localOffset: number;
	name: string;
	isDirectory: boolean;
	extra: Uint8Array;
	comment: string;
	timestamp: number;
	dataStart: number;
}

export type ZipDirectoryType = Record<string, ZipDirectoryEntry>;

const zipConstants = {
	eocdSignature: 0x06054B50,
	cdfhSignature: 0x02014B50,
	lfhSignature: 0x04034B50,
	eocdLen: 22,
	cdfhLen: 46,
	lfhLen: 30
};

export class ZipFile {
	private readonly options: ZipFileOptions;
	private readonly data: Uint8Array;
	private readonly view: DataView;
	private readonly entryTable: ZipDirectoryType;
	private static readonly textDecoder = new TextDecoder("utf-8", { fatal: false });

	constructor(options: ZipFileOptions) {
		this.options = options;
		this.data = options.data;
		this.view = new DataView(this.data.buffer, this.data.byteOffset, this.data.byteLength);
		this.entryTable = this.readZipDirectory();
	}

	getOptions(): ZipFileOptions {
		return this.options;
	}

	setOptions(options: Partial<ZipFileOptions>, force = false): void {
		void force;
		if (options.data) {
			throw new Error("ZipFile: setOptions(data) is not supported; create a new ZipFile");
		}
		Object.assign(this.options, options);
	}

	getZipDirectory(): ZipDirectoryType {
		return this.entryTable;
	}

	private getUint16(offset: number): number {
		return this.view.getUint16(offset, true);
	}

	private getUint32(offset: number): number {
		return this.view.getUint32(offset, true);
	}

	private readZipDirectory(): ZipDirectoryType {
		const earliestEocd = Math.max(0, this.data.length - zipConstants.eocdLen - 0xFFFF);
		let eocdOffset = -1;
		let entries = 0;
		let cdfhOffset = 0;
		let cdSize = 0;
		let commentLength = 0;

		for (let offset = this.data.length - zipConstants.eocdLen; offset >= earliestEocd; offset -= 1) {
			if (offset < 0 || this.getUint32(offset) !== zipConstants.eocdSignature) {
				continue;
			}
			const candidateEntries = this.getUint16(offset + 10);
			const candidateOffset = this.getUint32(offset + 16);
			const candidateSize = this.getUint32(offset + 12);
			const candidateCommentLength = this.getUint16(offset + 20);
			if (offset + zipConstants.eocdLen + candidateCommentLength !== this.data.length) {
				continue;
			}
			if (candidateOffset + candidateSize > this.data.length) {
				continue;
			}
			if (candidateEntries > 0 && this.getUint32(candidateOffset) !== zipConstants.cdfhSignature) {
				continue;
			}
			eocdOffset = offset;
			entries = candidateEntries;
			cdfhOffset = candidateOffset;
			cdSize = candidateSize;
			commentLength = candidateCommentLength;
			break;
		}

		if (eocdOffset < 0) {
			throw new Error(`${this.options.zipName}: Zip: End of central directory not found`);
		}
		void cdSize;
		void commentLength;

		const entryTable: ZipDirectoryType = {};
		let offset = cdfhOffset;
		for (let index = 0; index < entries; index += 1) {
			if (offset + zipConstants.cdfhLen > this.data.length) {
				throw new Error("Zip: Central directory header truncated");
			}
			if (this.getUint32(offset) !== zipConstants.cdfhSignature) {
				throw new Error("Zip: Bad central directory signature");
			}

			const version = this.getUint16(offset + 6),
				flag = this.getUint16(offset + 8),
				compressionMethod = this.getUint16(offset + 10),
				modificationTime = this.getUint16(offset + 12),
				modificationDate = this.getUint16(offset + 14),
				crc = this.getUint32(offset + 16),
				compressedSize = this.getUint32(offset + 20),
				size = this.getUint32(offset + 24),
				fileNameLength = this.getUint16(offset + 28),
				extraFieldLength = this.getUint16(offset + 30),
				fileCommentLength = this.getUint16(offset + 32),
				localOffset = this.getUint32(offset + 42),
				nameStart = offset + zipConstants.cdfhLen,
				extraStart = nameStart + fileNameLength,
				commentStart = extraStart + extraFieldLength,
				entryEnd = commentStart + fileCommentLength;

			if (!fileNameLength) {
				throw new Error("Zip: Entry name missing");
			}
			if ((flag & 0x40) !== 0) {
				throw new Error("Zip: Strong encryption is not supported");
			}
			if ((flag & 0x2000) !== 0) {
				throw new Error("Zip: Central directory encryption is not supported");
			}
			if (entryEnd > this.data.length) {
				throw new Error("Zip: Central directory entry truncated");
			}

			const name = ZipFile.textDecoder.decode(this.data.subarray(nameStart, extraStart));
			const localNameLength = localOffset + zipConstants.lfhLen > this.data.length
				? -1 : this.getUint16(localOffset + 26);
			const localExtraLength = localOffset + zipConstants.lfhLen > this.data.length
				? -1 : this.getUint16(localOffset + 28);
			if (localOffset + zipConstants.lfhLen > this.data.length
				|| this.getUint32(localOffset) !== zipConstants.lfhSignature
				|| localNameLength < 0 || localExtraLength < 0) {
				throw new Error(`Zip: Local file header not found at offset ${localOffset}`);
			}

			const dataStart = localOffset + zipConstants.lfhLen + localNameLength + localExtraLength;
			entryTable[name] = {
				signature: zipConstants.cdfhSignature,
				version,
				flag,
				compressionMethod,
				modificationTime,
				modificationDate,
				crc,
				compressedSize,
				size,
				fileNameLength,
				extraFieldLength,
				fileCommentLength,
				localOffset,
				name,
				isDirectory: name.endsWith("/"),
				extra: this.data.subarray(extraStart, commentStart),
				comment: ZipFile.textDecoder.decode(this.data.subarray(commentStart, entryEnd)),
				timestamp: 0,
				dataStart
			};
			offset = entryEnd;
		}
		return entryTable;
	}

	async readBinaryData(name: string, password?: string): Promise<Uint8Array> {
		const entry = this.entryTable[name];
		if (!entry || entry.isDirectory) {
			throw new Error(`Zip: File does not exist: ${name}`);
		}
		if (entry.dataStart + entry.compressedSize > this.data.length) {
			throw new Error(`Zip: Entry data truncated: ${name}`);
		}

		let data = this.data.subarray(entry.dataStart, entry.dataStart + entry.compressedSize);
		if (ZipCrypto.isEncrypted(entry)) {
			if (!password) {
				throw new Error("Zip: Password required");
			}
			data = ZipCrypto.decrypt(data, entry, password);
		}
		if (entry.compressionMethod === 8) {
			data = await ZipFile.inflateRaw(data);
		} else if (entry.compressionMethod !== 0) {
			throw new Error(`Zip: Compression method not supported: ${entry.compressionMethod}`);
		} else {
			data = data.slice();
		}
		if (data.length !== entry.size) {
			throw new Error(`Zip: Uncompressed size mismatch for ${name}`);
		}
		if (calculateCrc32(data) !== entry.crc) {
			throw new Error(`Zip: CRC-32 mismatch for ${name}`);
		}
		return data;
	}

	private static async inflateRaw(data: Uint8Array): Promise<Uint8Array> {
		if (typeof DecompressionStream === "undefined") {
			throw new Error("Zip: Raw DEFLATE decompression is not available in this runtime");
		}
		try {
			const input = new Uint8Array(data.length);
			input.set(data);
			const stream = new Blob([input.buffer as ArrayBuffer]).stream().pipeThrough(
				new DecompressionStream("deflate-raw")
			);
			return new Uint8Array(await new Response(stream).arrayBuffer());
		} catch (error) {
			void error;
			throw new Error("Zip: Raw DEFLATE decompression failed");
		}
	}

	async readData(name: string, password?: string): Promise<string> {
		const data = await this.readBinaryData(name, password);
		let out = "";
		const callSize = 25000;
		for (let offset = 0; offset < data.length;) {
			const chunk = data.subarray(offset, offset + callSize);
			out += String.fromCharCode(...chunk);
			offset += chunk.length;
		}
		return out;
	}

	static isProbablyZipFile(data: Uint8Array): boolean {
		if (data.length < 4) {
			return false;
		}
		const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
		return view.getUint32(0, true) === zipConstants.lfhSignature;
	}
}
