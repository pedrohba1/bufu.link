<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Feed Status Overview · The Pond</title>
	<meta name="description" content="Summary of feed directory health and removal rules." />
</svelte:head>

<div class="status-overview">
	<a href="/feeds" class="back-link">← Back to directory</a>

	<header>
		<h1>Status Overview</h1>
		<p class="subtitle">Summary of feed directory health and removal policies.</p>
	</header>

	{#if !data.dbAvailable}
		<p class="empty">The database is not available right now.</p>
	{:else if data.counts}
		<section class="counts-section">
			<h2>Counts by Status</h2>
			<div class="counts-grid">
				<div class="count-card count-card--total">
					<span class="count-card__value">{data.counts.total}</span>
					<span class="count-card__label">Total members</span>
				</div>
				<div class="count-card count-card--healthy">
					<span class="count-card__value">{data.counts.healthy}</span>
					<span class="count-card__label">Healthy</span>
				</div>
				<div class="count-card count-card--failing">
					<span class="count-card__value">{data.counts.failing}</span>
					<span class="count-card__label">Failing</span>
				</div>
				<div class="count-card count-card--blocked">
					<span class="count-card__value">{data.counts.blocked}</span>
					<span class="count-card__label">Blocked</span>
				</div>
				<div class="count-card count-card--pending">
					<span class="count-card__value">{data.counts.pending}</span>
					<span class="count-card__label">Pending</span>
				</div>
				<div class="count-card count-card--badge-missing">
					<span class="count-card__value">{data.counts.badge_missing}</span>
					<span class="count-card__label">Badge missing</span>
				</div>
				<div class="count-card count-card--removed">
					<span class="count-card__value">{data.counts.removed}</span>
					<span class="count-card__label">Removed</span>
				</div>
			</div>
		</section>
	{/if}

	<section class="rules-section">
		<h2>Removal Rules</h2>
		<dl class="rules-list">
			<dt>Transient failures</dt>
			<dd>
				Feeds experiencing timeouts, 5xx errors, DNS/TLS failures, or invalid XML
				are marked as <strong>failing</strong> and kept for up to <strong>21 days</strong>
				without a successful check before being automatically removed.
			</dd>

			<dt>Blocked feeds</dt>
			<dd>
				Feeds returning 401, 403, or 429 are marked as <strong>blocked</strong> and
				kept <strong>indefinitely</strong>. They are checked less frequently
				(every 3–7 days) and are never auto-removed for blockage alone.
			</dd>

			<dt>Missing badge</dt>
			<dd>
				If a member site removes the membership badge, the feed is marked as
				<strong>badge_missing</strong>. After <strong>7 consecutive days</strong>
				without the badge (with at least two missing observations), the member
				is automatically removed.
			</dd>

			<dt>Manual removal</dt>
			<dd>
				An administrator can soft-delete a member at any time. Soft-deleted members
				are excluded from the directory and OPML but remain in the database.
			</dd>
		</dl>
	</section>

	<section class="rules-section">
		<h2>Check Schedule</h2>
		<dl class="rules-list">
			<dt>Healthy feeds</dt>
			<dd>Checked every 6–12 hours with random jitter.</dd>

			<dt>Failing feeds</dt>
			<dd>Checked after 1 hour, then 6 hours, then daily for repeated failures.</dd>

			<dt>Blocked feeds</dt>
			<dd>Checked every 3–7 days with random jitter.</dd>

			<dt>Badge missing</dt>
			<dd>Checked daily until restored or removed.</dd>

			<dt>Pending feeds</dt>
			<dd>Checked within 1 hour of being added.</dd>
		</dl>
	</section>
</div>

<style>
	.status-overview {
		max-width: 720px;
		margin: 0 auto;
		padding: 2rem 1.5rem 4rem;
	}

	.back-link {
		display: inline-block;
		font-size: 0.85rem;
		color: var(--link);
		text-decoration: none;
		margin-bottom: 1.5rem;
	}

	.back-link:hover {
		text-decoration: underline;
	}

	h1 {
		font-size: 1.6rem;
		font-weight: 800;
		margin: 0 0 0.5rem;
	}

	.subtitle {
		font-size: 0.9rem;
		color: var(--text-muted);
		margin: 0 0 2rem;
	}

	.empty {
		color: var(--text-muted);
		font-size: 0.9rem;
	}

	.counts-section,
	.rules-section {
		margin-bottom: 2rem;
	}

	.counts-section h2,
	.rules-section h2 {
		font-size: 1rem;
		font-weight: 700;
		margin: 0 0 0.75rem;
		padding-bottom: 0.4rem;
		border-bottom: 1px solid var(--border);
	}

	.counts-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 0.75rem;
	}

	.count-card {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: 0.6rem;
		padding: 1rem;
		text-align: center;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.count-card__value {
		font-size: 1.6rem;
		font-weight: 800;
		line-height: 1;
	}

	.count-card__label {
		font-size: 0.75rem;
		color: var(--text-muted);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.count-card--total .count-card__value { color: var(--text); }
	.count-card--healthy .count-card__value { color: #7ab47a; }
	.count-card--failing .count-card__value { color: #dcaa50; }
	.count-card--blocked .count-card__value { color: #dc6464; }
	.count-card--pending .count-card__value { color: #8ca0c8; }
	.count-card--badge-missing .count-card__value { color: #dc6464; }
	.count-card--removed .count-card__value { color: #888; }

	.rules-list {
		display: grid;
		gap: 0.75rem;
		margin: 0;
	}

	.rules-list dt {
		font-size: 0.88rem;
		font-weight: 700;
		margin: 0;
	}

	.rules-list dd {
		font-size: 0.82rem;
		color: var(--text-muted);
		margin: 0;
		line-height: 1.5;
	}

	.rules-list strong {
		color: var(--text);
	}
</style>