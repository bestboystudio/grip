<script lang="ts">
	import Head from '#lib/Head.svelte';
	import { docHref, home } from '#lib/nav.ts';
	import { metaTitle } from '#lib/schema.ts';
	import { t } from '#lib/text.ts';
</script>

<Head title={metaTitle({ title: t('missing.title') })} description={t('missing.text')} path="/404" noindex />

<section class="wrap missing">
	<p class="code">404</p>
	<h1>{t('missing.title')}</h1>
	<p class="sub">{t('missing.text')}</p>
	<div class="actions">
		<a class="button primary" href={home()}>{t('missing.home')}</a>
		<a class="button secondary" href={docHref()}>{t('cta.docs')}</a>
	</div>
</section>

<style>
	.missing {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-block: 112px;
		text-align: center;
	}

	.code {
		color: var(--fg-faint);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	h1 {
		margin-top: 20px;
		font-size: clamp(30px, 3.4vw, 40px);
		font-weight: 550;
		line-height: 1.1;
		letter-spacing: -0.03em;
	}

	.sub {
		margin-top: 20px;
		color: var(--fg-muted);
		font-size: 18px;
		line-height: 1.55;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 32px;
	}
</style>
