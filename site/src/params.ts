// The matcher of the language every page's path may start with.
import { defineParams } from '@sveltejs/kit/params';
import { fromSegment } from '#lib/locale.ts';

export const params = defineParams({ locale: fromSegment });
