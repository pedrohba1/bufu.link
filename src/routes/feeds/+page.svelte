<script lang="ts">
	import FeedMemberCard from '$lib/components/FeedMemberCard.svelte';
	import BadgeLegend from '$lib/components/BadgeLegend.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>Feed Directory · The Pond</title>
	<meta name="description" content="A directory of subscribed RSS and Atom feeds in The Pond webring." />
</svelte:head>

<div class="feeds-page">
	<header class="feeds-header">
		<h1>Feed Directory</h1>
		<p class="feeds-header__subtitle">
			Member sites in The Pond webring. Each site carries the membership badge
			and provides an RSS or Atom feed.
		</p>
		{#if data.dbAvailable}
			<div class="feeds-header__stats">
				<span class="feeds-header__count">{data.total} {data.total === 1 ? 'member' : 'members'}</span>
				{#if data.counts?.healthy}
					<span class="feeds-header__stat feeds-header__stat--healthy">{data.counts.healthy} healthy</span>
				{/if}
				{#if data.counts?.failing}
					<span class="feeds-header__stat feeds-header__stat--failing">{data.counts.failing} failing</span>
				{/if}
				{#if data.counts?.blocked}
					<span class="feeds-header__stat feeds-header__stat--blocked">{data.counts.blocked} blocked</span>
				{/if}
				{#if data.counts?.pending}
					<span class="feeds-header__stat feeds-header__stat--pending">{data.counts.pending} pending</span>
				{/if}
			</div>
		{/if}
	</header>

	<div class="feeds-actions">
		<a href="/feeds/opml.xml" class="feeds-actions__link" download="the-pond-subscriptions.opml">
			<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
				<polyline points="7 10 12 15 17 10"/>
				<line x1="12" y1="15" x2="12" y2="3"/>
			</svg>
			Download OPML
		</a>
		<a href="/feeds/status" class="feeds-actions__link">
			<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<circle cx="12" cy="12" r="10"/>
				<line x1="12" y1="16" x2="12" y2="12"/>
				<line x1="12" y1="8" x2="12.01" y2="8"/>
			</svg>
			Status overview
		</a>
	</div>

	{#if !data.dbAvailable}
		<div class="feeds-empty">
			<p>The feed directory is not available right now. Please try again later.</p>
		</div>
	{:else if data.members.length === 0}
		<div class="feeds-empty">
			<p>No members yet. The directory will populate as sites are added.</p>
		</div>
	{:else}
		<div class="feeds-grid">
			{#each data.members as member (member.id)}
				<FeedMemberCard {member} />
			{/each}
		</div>
	{/if}

	<section class="feeds-info">
		<BadgeLegend />
		<div class="feeds-badge-section">
			<h3>Membership badge</h3>
			<p>
				Members display this badge on their site to show they are part of the directory.
				If you would like to join, contact the site administrator.
			</p>
			<div class="feeds-badge-preview">
				<a href="/feeds">
					<img src="/feed-member.svg" alt="Member of The Pond" width="120" height="36" />
				</a>
			</div>
			<p class="feeds-badge-code-label">Badge HTML:</p>
			<pre class="feeds-badge-code"><code>&lt;a href="https://bufu.link/feeds"&gt;
  &lt;img src="https://bufu.link/feed-member.svg"
       alt="Member of The Pond" /&gt;
&lt;/a&gt;</code></pre>
		</div>
	</section>

	<section class="feeds-republished">
		<header class="feeds-republished__header">
			<h2>Republished</h2>
			<p class="feeds-republished__subtitle">
				These are republished blogposts and such, that I really enjoyed and would like
				to share. They are from other websites.
			</p>
		</header>

		{#if data.republished.length === 0}
			<p class="feeds-republished__empty">No republished articles yet.</p>
		{:else}
			<ul class="feeds-republished__list">
				{#each data.republished as article (article.slug)}
					<li class="feeds-republished__item">
						<a
							href="/articles/{article.slug}"
							class="feeds-republished__link"
						>
							{article.title}
						</a>
						<span class="feeds-republished__date">
							{new Date(article.date).toLocaleDateString(undefined, {
								month: 'long',
								year: 'numeric'
							})}
						</span>
						{#if article.sourceUrl}
							<a
								href={article.sourceUrl}
								class="feeds-republished__source"
								target="_blank"
								rel="noopener noreferrer"
							>
								{article.sourceTitle ?? 'Original source'} ↗
							</a>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>

<style>
	.feeds-page {
		max-width: 960px;
		margin: 0 auto;
		padding: 2rem 1.5rem 4rem;
	}

	.feeds-header {
		margin-bottom: 2rem;
	}

	.feeds-header h1 {
		font-size: 2rem;
		font-weight: 800;
		margin: 0 0 0.5rem;
	}

	.feeds-header__subtitle {
		font-size: 0.95rem;
		color: var(--text-muted);
		margin: 0 0 1rem;
		line-height: 1.5;
	}

	.feeds-header__stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		align-items: center;
		font-size: 0.82rem;
	}

	.feeds-header__count {
		font-weight: 700;
		color: var(--text);
	}

	.feeds-header__stat {
		padding: 0.15em 0.6em;
		border-radius: 0.3em;
		font-weight: 600;
		font-size: 0.75rem;
	}

	.feeds-header__stat--healthy {
		background: rgba(120, 180, 120, 0.18);
		color: #7ab47a;
	}

	.feeds-header__stat--failing {
		background: rgba(220, 170, 80, 0.15);
		color: #dcaa50;
	}

	.feeds-header__stat--blocked {
		background: rgba(220, 100, 100, 0.15);
		color: #dc6464;
	}

	.feeds-header__stat--pending {
		background: rgba(140, 160, 200, 0.15);
		color: #8ca0c8;
	}

	.feeds-actions {
		display: flex;
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.feeds-actions__link {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--link);
		text-decoration: none;
		padding: 0.5rem 1rem;
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		background: var(--bg-card);
		transition: border-color 0.2s ease, box-shadow 0.2s ease;
	}

	.feeds-actions__link:hover {
		border-color: var(--link);
		box-shadow: 0 2px 8px var(--shadow);
	}

	.feeds-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1rem;
		margin-bottom: 3rem;
	}

	@media (min-width: 640px) {
		.feeds-grid {
			grid-template-columns: 1fr 1fr;
		}
	}

	.feeds-empty {
		text-align: center;
		padding: 3rem 1rem;
		color: var(--text-muted);
		font-size: 0.95rem;
	}

	.feeds-info {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
		margin-top: 2rem;
	}

	.feeds-badge-section {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: 0.75rem;
		padding: 1.25rem 1.5rem;
	}

	.feeds-badge-section h3 {
		font-size: 0.9rem;
		font-weight: 700;
		margin: 0 0 0.5rem;
	}

	.feeds-badge-section p {
		font-size: 0.82rem;
		color: var(--text-muted);
		margin: 0 0 0.75rem;
		line-height: 1.5;
	}

	.feeds-badge-preview {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		margin-bottom: 0.75rem;
		background: var(--bg);
	}

	.feeds-badge-preview img {
		display: block;
	}

	.feeds-badge-preview a {
		display: block;
	}

	.feeds-badge-code-label {
		font-size: 0.75rem !important;
		font-weight: 600 !important;
		color: var(--text) !important;
		margin-top: 0.75rem !important;
		margin-bottom: 0.35rem !important;
	}

	.feeds-badge-code {
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		padding: 0.75rem 1rem;
		font-size: 0.72rem;
		line-height: 1.5;
		overflow-x: auto;
		margin: 0;
	}

	@media (max-width: 768px) {
		.feeds-info {
			grid-template-columns: 1fr;
		}
	}

	.feeds-republished {
		margin-top: 2.5rem;
	}

	.feeds-republished__header {
		margin-bottom: 1rem;
	}

	.feeds-republished__header h2 {
		font-size: 1.15rem;
		font-weight: 800;
		margin: 0 0 0.4rem;
	}

	.feeds-republished__subtitle {
		font-size: 0.88rem;
		color: var(--text-muted);
		margin: 0;
		line-height: 1.5;
	}

	.feeds-republished__empty {
		font-size: 0.9rem;
		color: var(--text-muted);
	}

	.feeds-republished__list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 1rem;
	}

	.feeds-republished__item {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: 0.6rem;
		padding: 1rem 1.25rem;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 1rem;
	}

	.feeds-republished__link {
		font-size: 0.95rem;
		font-weight: 700;
		color: var(--link);
		text-decoration: none;
	}

	.feeds-republished__link:hover {
		text-decoration: underline;
	}

	.feeds-republished__date {
		font-size: 0.8rem;
		color: var(--text-muted);
		font-style: italic;
	}

	.feeds-republished__source {
		margin-left: auto;
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--link);
		text-decoration: none;
		opacity: 0.85;
	}

	.feeds-republished__source:hover {
		opacity: 1;
		text-decoration: underline;
	}
</style>