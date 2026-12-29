// Every translation was made from the English of now. One that was not is stale: `node site/i18n.ts status <code>` lists
// them, and `stamp` marks one as done once it is translated again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { status, TRANSLATED } from '../i18n.ts';

for (const lang of TRANSLATED)
	test(`${lang}: no translation is older than its English`, () => {
		const { stale } = status(lang);
		assert.equal(stale.length, 0, `\n${stale.join('\n')}`);
	});
