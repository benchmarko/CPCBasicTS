import type { IStorage, RuntimeHost } from "../Interfaces";
import { createMemoryStorage } from "../MemoryStorage";
import { UiUtils } from "./UiUtils";

export function createBrowserHost(overrides: Partial<RuntimeHost> = {}, quiet = false): RuntimeHost {
	let fallbackStorage: IStorage | undefined;

	return {
		get storage() {
			if (overrides.storage) {
				return overrides.storage;
			}
			if (fallbackStorage) {
				return fallbackStorage;
			}

			let storage: Storage | undefined,
				accessFailed = false,
				accessError: unknown;

			try {
				storage = window.localStorage;
			} catch (error) {
				accessFailed = true;
				accessError = error;
			}

			if (storage) {
				return storage;
			}

			if (!quiet) {
				if (accessFailed) {
					UiUtils.console.warn("BrowserHost: localStorage is inaccessible; using temporary in-memory storage.", accessError);
				} else {
					UiUtils.console.warn("BrowserHost: localStorage is unavailable; using temporary in-memory storage.");
				}
			}
			fallbackStorage = createMemoryStorage();
			return fallbackStorage;
		},
		loadScript: overrides.loadScript ?? UiUtils.loadScript,
		atobFn: (input) => overrides.atobFn ? overrides.atobFn(input) : window.atob(input),
		btoaFn: (input) => overrides.btoaFn ? overrides.btoaFn(input) : window.btoa(input),
		setTimeout: (callback, delay) => overrides.setTimeout ? overrides.setTimeout(callback, delay) : window.setTimeout(callback, delay)
	};
}