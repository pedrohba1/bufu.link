<script lang="ts">
	type BadgeVariant = 'healthy' | 'failing' | 'blocked' | 'pending' | 'badge_missing' | 'removed' | 'source_ns' | 'rsscloud';

	interface Props {
		variant: BadgeVariant;
		label?: string;
	}

	let { variant, label }: Props = $props();
</script>

{#if variant === 'source_ns'}
	<span class="feed-badge feed-badge--source-ns" title="Supports the Source namespace">
		{label ?? 'source ns'}
	</span>
{:else if variant === 'rsscloud'}
	<span class="feed-badge feed-badge--rsscloud" title="Supports rssCloud notifications">
		{label ?? 'rssCloud'}
	</span>
{:else if variant === 'healthy'}
	<span class="feed-badge feed-badge--healthy" title="Feed is healthy">
		{label ?? 'healthy'}
	</span>
{:else if variant === 'failing'}
	<span class="feed-badge feed-badge--failing" title="Feed is experiencing temporary failures">
		{label ?? 'failing'}
	</span>
{:else if variant === 'blocked'}
	<span class="feed-badge feed-badge--blocked" title="Feed is blocked or requires authentication">
		{label ?? 'blocked'}
	</span>
{:else if variant === 'pending'}
	<span class="feed-badge feed-badge--pending" title="Feed has not been checked yet">
		{label ?? 'pending'}
	</span>
{:else if variant === 'badge_missing'}
	<span class="feed-badge feed-badge--badge-missing" title="Membership badge is missing from site">
		{label ?? 'badge missing'}
	</span>
{:else if variant === 'removed'}
	<span class="feed-badge feed-badge--removed" title="Member has been removed">
		{label ?? 'removed'}
	</span>
{/if}

<style>
	.feed-badge {
		display: inline-block;
		font-size: 0.65rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		padding: 0.15em 0.5em;
		border-radius: 0.3em;
		line-height: 1.4;
		white-space: nowrap;
	}

	.feed-badge--healthy {
		background: rgba(120, 180, 120, 0.18);
		color: #7ab47a;
		border: 1px solid rgba(120, 180, 120, 0.3);
	}

	.feed-badge--failing {
		background: rgba(220, 170, 80, 0.15);
		color: #dcaa50;
		border: 1px solid rgba(220, 170, 80, 0.3);
	}

	.feed-badge--blocked {
		background: rgba(220, 100, 100, 0.15);
		color: #dc6464;
		border: 1px solid rgba(220, 100, 100, 0.3);
	}

	.feed-badge--pending {
		background: rgba(140, 160, 200, 0.15);
		color: #8ca0c8;
		border: 1px solid rgba(140, 160, 200, 0.3);
	}

	.feed-badge--badge-missing {
		background: rgba(220, 100, 100, 0.12);
		color: #dc6464;
		border: 1px solid rgba(220, 100, 100, 0.25);
	}

	.feed-badge--removed {
		background: rgba(120, 120, 120, 0.12);
		color: #888;
		border: 1px solid rgba(120, 120, 120, 0.25);
	}

	.feed-badge--source-ns {
		background: rgba(160, 140, 220, 0.15);
		color: #a08cdc;
		border: 1px solid rgba(160, 140, 220, 0.3);
	}

	.feed-badge--rsscloud {
		background: rgba(100, 180, 220, 0.15);
		color: #64b4dc;
		border: 1px solid rgba(100, 180, 220, 0.3);
	}
</style>