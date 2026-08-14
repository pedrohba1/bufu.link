<script lang="ts">
	import FeedBadge from '$lib/components/FeedBadge.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function formatDate(iso: string | null): string {
		if (!iso) return '—';
		try {
			return new Date(iso).toLocaleString('en-US', {
				year: 'numeric',
				month: 'short',
				day: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			});
		} catch {
			return iso;
		}
	}

	function statusExplanation(status: string, httpStatus: number | null, error: string | null): string {
		switch (status) {
			case 'healthy':
				return 'The feed is responding normally with valid RSS or Atom content.';
			case 'failing':
				if (httpStatus) return `The feed returned HTTP ${httpStatus}. It will be kept for up to 21 days of failures before removal.`;
				if (error) return `The feed could not be fetched: ${error}. It will be kept for up to 21 days before removal.`;
				return 'The feed is experiencing temporary failures. It will be kept for up to 21 days before removal.';
			case 'blocked':
				if (httpStatus === 403 || httpStatus === 401) return `The feed returned HTTP ${httpStatus}, indicating it requires authentication or blocks automated access. It is kept indefinitely.`;
				if (httpStatus === 429) return 'The feed is rate-limiting requests. It is kept indefinitely and checked less frequently.';
				return 'The feed appears to be behind a challenge or bot protection. It is kept indefinitely.';
			case 'badge_missing':
				return 'The membership badge is not present on the site. The member will be removed after 7 consecutive days without the badge.';
			case 'pending':
				return 'This feed has not been checked yet. The first check will happen shortly.';
			case 'removed':
				return 'This member has been removed from the directory.';
			default:
				return 'Unknown status.';
		}
	}
</script>

<svelte:head>
	<title>{data.member.title || data.member.site_url} · Feed Status · The Pond</title>
	<meta name="description" content={`Feed status details for ${data.member.title || data.member.site_url}`} />
</svelte:head>

<div class="status-page">
	<a href="/feeds" class="back-link">← Back to directory</a>

	<header class="status-header">
		<h1>{data.member.title || data.member.site_url}</h1>
		<div class="status-header__badges">
			<FeedBadge variant={data.member.status} />
			{#if data.member.has_source_namespace}
				<FeedBadge variant="source_ns" />
			{/if}
			{#if data.member.has_rsscloud}
				<FeedBadge variant="rsscloud" />
			{/if}
		</div>
	</header>

	{#if data.member.description}
		<p class="status-description">{data.member.description}</p>
	{/if}

	<section class="status-section">
		<h2>Current Status</h2>
		<p class="status-explanation">
			{statusExplanation(data.member.status, data.member.http_status, data.member.last_error)}
		</p>
		<dl class="status-details">
			<dt>Status</dt>
			<dd><FeedBadge variant={data.member.status} /></dd>

			<dt>HTTP status</dt>
			<dd>{data.member.http_status ?? '—'}</dd>

			<dt>Failure count</dt>
			<dd>{data.member.failure_count}</dd>

			<dt>Last error</dt>
			<dd>{data.member.last_error ?? '—'}</dd>

			<dt>Last checked</dt>
			<dd>{formatDate(data.member.last_checked_at)}</dd>

			<dt>Last successful check</dt>
			<dd>{formatDate(data.member.last_success_at)}</dd>

			<dt>Next check</dt>
			<dd>{formatDate(data.member.next_check_at)}</dd>

			<dt>Added</dt>
			<dd>{formatDate(data.member.added_at)}</dd>
		</dl>
	</section>

	<section class="status-section">
		<h2>URLs</h2>
		<dl class="status-details">
			<dt>Site URL</dt>
			<dd><a href={data.member.site_url} target="_blank" rel="noopener noreferrer">{data.member.site_url}</a></dd>

			<dt>Feed URL</dt>
			<dd>{#if data.member.feed_url}<a href={data.member.feed_url!} target="_blank" rel="noopener noreferrer">{data.member.feed_url}</a>{:else}—{/if}</dd>
		</dl>
	</section>

	<section class="status-section">
		<h2>Detected Features</h2>
		<dl class="status-details">
			<dt>Source namespace</dt>
			<dd>{data.member.has_source_namespace ? 'Yes' : 'No'}</dd>

			<dt>rssCloud</dt>
			<dd>{data.member.has_rsscloud ? 'Yes' : 'No'}</dd>

			{#if data.member.has_rsscloud}
				<dt>rssCloud domain</dt>
				<dd>{data.member.rsscloud_domain ?? '—'}</dd>

				<dt>rssCloud port</dt>
				<dd>{data.member.rsscloud_port ?? '—'}</dd>

				<dt>rssCloud path</dt>
				<dd>{data.member.rsscloud_path ?? '—'}</dd>

				<dt>rssCloud protocol</dt>
				<dd>{data.member.rsscloud_protocol ?? '—'}</dd>
			{/if}
		</dl>
	</section>

	<section class="status-section">
		<h2>Badge State</h2>
		<dl class="status-details">
			<dt>Badge present</dt>
			<dd>{data.member.badge_present ? 'Yes' : 'No'}</dd>

			<dt>Badge missing since</dt>
			<dd>{formatDate(data.member.badge_missing_since)}</dd>
		</dl>
	</section>

	<section class="status-section">
		<h2>Recent Check History</h2>
		{#if data.checks.length === 0}
			<p class="status-empty">No checks have been recorded yet.</p>
		{:else}
			<table class="check-table">
				<thead>
					<tr>
						<th>Date</th>
						<th>Result</th>
						<th>HTTP</th>
						<th>Duration</th>
						<th>Error</th>
					</tr>
				</thead>
				<tbody>
					{#each data.checks as check (check.id)}
						<tr>
							<td>{formatDate(check.checked_at)}</td>
							<td><FeedBadge variant={check.result} /></td>
							<td>{check.http_status ?? '—'}</td>
							<td>{check.duration_ms != null ? `${check.duration_ms}ms` : '—'}</td>
							<td class="check-error">{check.error ?? '—'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</section>
</div>

<style>
	.status-page {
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

	.status-header {
		margin-bottom: 1rem;
	}

	.status-header h1 {
		font-size: 1.6rem;
		font-weight: 800;
		margin: 0 0 0.5rem;
		line-height: 1.3;
	}

	.status-header__badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.status-description {
		font-size: 0.9rem;
		color: var(--text-muted);
		margin: 0 0 2rem;
		line-height: 1.5;
	}

	.status-section {
		margin-bottom: 2rem;
	}

	.status-section h2 {
		font-size: 1rem;
		font-weight: 700;
		margin: 0 0 0.75rem;
		padding-bottom: 0.4rem;
		border-bottom: 1px solid var(--border);
	}

	.status-explanation {
		font-size: 0.88rem;
		color: var(--text-muted);
		margin: 0 0 1rem;
		line-height: 1.5;
	}

	.status-details {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.4rem 1rem;
		font-size: 0.85rem;
		margin: 0;
	}

	.status-details dt {
		color: var(--text-muted);
		font-weight: 600;
		white-space: nowrap;
	}

	.status-details dd {
		margin: 0;
		word-break: break-word;
	}

	.status-details a {
		color: var(--link);
		text-decoration: none;
	}

	.status-details a:hover {
		text-decoration: underline;
	}

	.status-empty {
		font-size: 0.85rem;
		color: var(--text-muted);
	}

	.check-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8rem;
	}

	.check-table th {
		text-align: left;
		font-weight: 600;
		color: var(--text-muted);
		padding: 0.4rem 0.5rem;
		border-bottom: 1px solid var(--border);
	}

	.check-table td {
		padding: 0.4rem 0.5rem;
		border-bottom: 1px solid var(--border);
		vertical-align: top;
	}

	.check-error {
		color: var(--text-muted);
		font-size: 0.75rem;
		max-width: 200px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	@media (max-width: 640px) {
		.check-table {
			font-size: 0.72rem;
		}

		.check-error {
			max-width: 120px;
		}
	}
</style>