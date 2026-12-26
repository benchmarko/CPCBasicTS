// Shared ZIP format helpers

let crcTable: Uint32Array | undefined;

function createCrcTable(): Uint32Array {
	const table = new Uint32Array(256);
	for (let value = 0; value < table.length; value += 1) {
		let crc = value;
		for (let bit = 0; bit < 8; bit += 1) {
			crc = (crc & 1) ? (crc >>> 1) ^ 0xEDB88320 : crc >>> 1;
		}
		table[value] = crc >>> 0;
	}
	return table;
}

export function updateCrc32(crc: number, byte: number): number {
	crcTable ??= createCrcTable();
	return ((crc >>> 8) ^ crcTable[(crc ^ byte) & 0xFF]) >>> 0;
}

export function calculateCrc32(data: Uint8Array): number {
	let crc = 0xFFFFFFFF;
	for (const byte of data) {
		crc = updateCrc32(crc, byte);
	}
	return (crc ^ 0xFFFFFFFF) >>> 0;
}
