// Every English page and line exists in every language. A page without a translation is not built and its links go to the
// English one, so nothing breaks while this fails; it says what is left to translate.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { status, TRANSLATED } from '../i18n.ts';

for (const lang of TRANSLATED)
	test(`${lang}: every English entry is translated`, () => {
		const { missing } = status(lang);
		assert.equal(missing.length, 0, `${missing.length} missing: node site/i18n.ts status ${lang}`);
	});
