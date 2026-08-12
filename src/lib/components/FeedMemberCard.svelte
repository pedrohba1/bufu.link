<script lang="ts">
	import FeedBadge from './FeedBadge.svelte';
	import type { FeedMember } from '$lib/server/feeds/types';

	interface Props {
		member: FeedMember;
	}

	let { member }: Props = $props();

	function formatDate(iso: string | null): string {
		if (!iso) return '—';
		try {
			return new Date(iso).toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'short',
				day: 'numeric'
			});
		} catch {
			return iso;
		}
	}
</script>

<article class="member-card">
	<div class="member-card__header">
		<h3 class="member-card__title">
			<a href={member.site_url} target="_blank" rel="noopener noreferrer">
				{member.title || member.site_url}
			</a>
		</h3>
		<div class="member-card__badges">
			<FeedBadge variant={member.status} />
			{#if member.has_source_namespace}
				<FeedBadge variant="source_ns" />
			{/if}
			{#if member.has_rsscloud}
				<FeedBadge variant="rsscloud" />
			{/if}
		</div>
	</div>

	<div class="member-card__body">
		{#if member.description}
			<p class="member-card__description">{member.description}</p>
		{/if}

		<dl class="member-card__details">
			<dt>Site</dt>
			<dd>
				<a href={member.site_url} target="_blank" rel="noopener noreferrer" class="member-card__url">
					{member.site_url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
				</a>
			</dd>
			{#if member.feed_url}
				<dt>Feed</dt>
				<dd>
					<a href={member.feed_url!} target="_blank" rel="noopener noreferrer" class="member-card__url">
						{member.feed_url!.replace(/^https?:\/\//, '').replace(/\/$/, '')}
					</a>
				</dd>
			{/if}
			{#if member.last_success_at}
				<dt>Last checked</dt>
				<dd>{formatDate(member.last_checked_at)}</dd>
			{/if}
		</dl>
	</div>

	<a href="/feeds/{member.id}" class="member-card__link" aria-label={`Details for ${member.title || member.site_url}`}>
		<span class="member-card__link-text">View details</span>
		<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<path d="M9 18l6-6-6-6"/>
		</svg>
	</a>
</article>

<style>
	.member-card {
		background: var(--bg-card);
		border: 1px solid var(--border);
		border-radius: 0.75rem;
		padding: 1.25rem 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		transition: box-shadow 0.2s ease, border-color 0.2s ease;
		position: relative;
	}

	.member-card:hover {
		box-shadow: 0 4px 16px var(--shadow-hover);
		border-color: var(--link);
	}

	.member-card__header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 0.75rem;
	}

	.member-card__title {
		font-size: 1.1rem;
		font-weight: 700;
		margin: 0;
		line-height: 1.3;
	}

	.member-card__title a {
		color: var(--text);
		text-decoration: none;
	}

	.member-card__title a:hover {
		color: var(--link);
	}

	.member-card__badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		flex-shrink: 0;
	}

	.member-card__body {
		flex: 1;
	}

	.member-card__description {
		font-size: 0.85rem;
		opacity: 0.75;
		margin: 0 0 0.5rem;
		line-height: 1.5;
	}

	.member-card__details {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.15rem 0.75rem;
		font-size: 0.78rem;
		margin: 0;
	}

	.member-card__details dt {
		color: var(--text-muted);
		font-weight: 600;
	}

	.member-card__details dd {
		margin: 0;
	}

	.member-card__url {
		color: var(--link);
		text-decoration: none;
		word-break: break-all;
	}

	.member-card__url:hover {
		text-decoration: underline;
	}

	.member-card__link {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--link);
		text-decoration: none;
		margin-top: 0.25rem;
	}

	.member-card__link:hover {
		text-decoration: underline;
	}

	@media (max-width: 640px) {
		.member-card {
			padding: 1rem;
		}

		.member-card__header {
			flex-direction: column;
			gap: 0.4rem;
		}
	}
</style>