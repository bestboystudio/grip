import type { Locale } from '../../src/shared/locales.ts';
import type { Ui } from './lib/schema.ts';

declare global {
	namespace App {
		interface PageData {
			// The words and links around the page in its language, and every language the page is in.
			ui: Ui;
			locales: readonly Locale[];
			// The 404, which hydrates at whatever address was asked for, so no route says that it is one.
			missing?: true;
		}
	}

	interface Window {
		logdash?: Readonly<{
			// It leaves out a prop that is undefined.
			track(name: string, props?: Record<string, string | number | boolean | undefined>): void;
		}>;
	}
}

export {};
