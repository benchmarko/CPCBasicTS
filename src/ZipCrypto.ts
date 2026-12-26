// Traditional PKWARE ZipCrypto

import { updateCrc32 } from "./ZipFormat";

export interface ZipCryptoHeader {
	flag: number;
	modificationTime: number;
	crc: number;
}

export class ZipCrypto {
	static isEncrypted(header: ZipCryptoHeader): boolean {
		return (header.flag & 1) !== 0;
	}

	private static updateKeys(keys: number[], value: number): void {
		keys[0] = updateCrc32(keys[0], value);
		keys[1] = (keys[1] + (keys[0] & 0xff)) >>> 0;
		keys[1] = (Math.imul(keys[1], 134775813) + 1) >>> 0;
		keys[2] = updateCrc32(keys[2], (keys[1] >>> 24) & 0xff);
	}

	private static initKeys(password: string): number[] {
		const keys = [0x12345678, 0x23456789, 0x34567890];
		for (let i = 0; i < password.length; i += 1) {
			ZipCrypto.updateKeys(keys, password.charCodeAt(i));
		}
		return keys;
	}

	private static decryptByte(keys: number[], value: number): number {
		const temp = (keys[2] | 2) >>> 0;
		const decrypted = value ^ ((Math.imul(temp, temp ^ 1) >>> 8) & 0xff);
		ZipCrypto.updateKeys(keys, decrypted);
		return decrypted;
	}

	static decrypt(data: Uint8Array, header: ZipCryptoHeader, password: string): Uint8Array {
		if (data.length < 12) {
			throw new Error("ZipCrypto: Encrypted entry is too short");
		}
		const keys = ZipCrypto.initKeys(password);
		const decryptedHeader = new Uint8Array(12);
		for (let i = 0; i < 12; i += 1) {
			decryptedHeader[i] = ZipCrypto.decryptByte(keys, data[i]);
		}

		const checkByte = (header.flag & 0x8) !== 0
			? (header.modificationTime >> 8) & 0xff
			: (header.crc >>> 24) & 0xff;
		if (decryptedHeader[11] !== checkByte) {
			throw new Error("ZipCrypto: The password did not match.");
		}

		const out = new Uint8Array(data.length - 12);
		for (let i = 12; i < data.length; i += 1) {
			out[i - 12] = ZipCrypto.decryptByte(keys, data[i]);
		}
		return out;
	}
}
