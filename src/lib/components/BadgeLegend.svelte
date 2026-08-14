<script lang="ts">
</script>

<div class="badge-legend">
	<h3 class="badge-legend__title">Status badges</h3>
	<dl class="badge-legend__list">
		<dt><span class="badge-legend__swatch badge-legend__swatch--healthy"></span> Healthy</dt>
		<dd>Feed is responding normally</dd>

		<dt><span class="badge-legend__swatch badge-legend__swatch--failing"></span> Failing</dt>
		<dd>Feed is experiencing temporary errors (kept for up to 21 days)</dd>

		<dt><span class="badge-legend__swatch badge-legend__swatch--blocked"></span> Blocked</dt>
		<dd>Feed requires authentication or is bot-protected (kept indefinitely)</dd>

		<dt><span class="badge-legend__swatch badge-legend__swatch--pending"></span> Pending</dt>
		<dd>Feed has not been checked yet</dd>

		<dt><span class="badge-legend__swatch badge-legend__swatch--badge-missing"></span> Badge missing</dt>
		<dd>The membership badge is not present on the site (removed after 7 days)</dd>
	</dl>

	<h3 class="badge-legend__title">Feature badges</h3>
	<dl class="badge-legend__list">
		<dt><span class="badge-legend__swatch badge-legend__swatch--source-ns"></span> source ns</dt>
		<dd>Feed supports the Source namespace</dd>

		<dt><span class="badge-legend__swatch badge-legend__swatch--rsscloud"></span> rssCloud</dt>
		<dd>Feed advertises rssCloud for push notifications</dd>
	</dl>
</div>

<style>
	.badge-legend {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: 0.75rem;
		padding: 1.25rem 1.5rem;
		font-size: 0.82rem;
	}

	.badge-legend__title {
		font-size: 0.9rem;
		font-weight: 700;
		margin: 0 0 0.75rem;
	}

	.badge-legend__title:not(:first-child) {
		margin-top: 1rem;
	}

	.badge-legend__list {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.35rem 0.75rem;
		margin: 0;
	}

	.badge-legend__list dt {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-weight: 600;
		white-space: nowrap;
	}

	.badge-legend__list dd {
		margin: 0;
		color: var(--text-muted);
	}

	.badge-legend__swatch {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 0.2rem;
		flex-shrink: 0;
	}

	.badge-legend__swatch--healthy { background: #7ab47a; }
	.badge-legend__swatch--failing { background: #dcaa50; }
	.badge-legend__swatch--blocked { background: #dc6464; }
	.badge-legend__swatch--pending { background: #8ca0c8; }
	.badge-legend__swatch--badge-missing { background: #dc6464; }
	.badge-legend__swatch--source-ns { background: #a08cdc; }
	.badge-legend__swatch--rsscloud { background: #64b4dc; }
</style>