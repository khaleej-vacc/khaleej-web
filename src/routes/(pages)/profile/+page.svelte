<script lang="ts">
	import type { PageProps } from './$types';

	import { UserRound, Check, X } from 'lucide-svelte';

	import { formatDuration, formatSessionDate } from '$lib/activity';

	import bgImage from '$lib/assets/images/bg.png?enhanced';

	let { data }: PageProps = $props();

	const user = $derived(data.user);

	const membership = $derived(data.vacc && data.vacc.status !== 'none' ? (data.vacc.status === 'home' ? 'Resident' : 'Visiting') : null);

	const positions = ['DEL', 'GND', 'TWR', 'APP', 'CTR'];
</script>

{#snippet field(label: string, value: string | null | undefined, sub?: string | null)}
	<div class="flex flex-col gap-0.5">
		<dt class="text-xs font-medium uppercase tracking-wider text-base-content/60">{label}</dt>
		<dd class="text-lg font-semibold">{value || '—'}</dd>
		{#if sub}
			<dd class="text-sm text-base-content/60">{sub}</dd>
		{/if}
	</div>
{/snippet}

<main class="flex flex-col">
	<section class="relative isolate min-h-[40dvh] bg-cover bg-center bg-no-repeat" style="background-image: url({bgImage});">
		<enhanced:img src={bgImage} alt="Background Image" class="absolute inset-0 -z-20 h-full w-full object-cover object-center" />

		<!-- Background Overlay -->
		<div class="absolute inset-0 -z-10 bg-gradient-to-b from-black/60 via-black/40 to-black/60"></div>

		<div class="container mx-auto">
			<div class="flex min-h-[40dvh] flex-col items-center justify-center">
				<div class="flex items-center gap-2 text-2xl font-bold text-secondary md:text-4xl">
					<UserRound size={36} /> My Profile
				</div>
			</div>
		</div>

		<!-- Bottom Gradient -->
		<div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-base-300"></div>
	</section>

	<section class="bg-base-300 py-10">
		<div class="container flex min-h-[40vh] flex-col items-center gap-6">
			{#if !user}
				<div class="card card-body w-full max-w-3xl items-center border border-base-content/10 bg-base-100 text-center">
					<p>Log in with your VATSIM account to see your profile.</p>
					<a href="/auth/login?redirect=/profile" data-sveltekit-reload class="btn btn-secondary mt-2">Login with VATSIM</a>
				</div>
			{:else}
				<div class="card w-full max-w-3xl border border-base-content/10 bg-base-100">
					<div class="card-body gap-6">
						<div class="flex flex-col gap-2">
							<h2 class="text-2xl font-bold">{user.name}</h2>

							<div class="flex flex-wrap items-center gap-2">
								<span class="badge badge-neutral">CID {user.cid}</span>

								{#if data.vacc?.staffPost}
									<span class="badge badge-outline badge-secondary">{data.vacc.staffPost}</span>
								{/if}
							</div>
						</div>

						<dl class="grid gap-6 border-t border-base-content/10 pt-6 sm:grid-cols-2">
							{@render field('ATC Rating', user.rating, user.ratingLong)}
							{@render field('Pilot Rating', user.pilotRating, user.pilotRatingLong)}
						</dl>

						<dl class="grid gap-6 border-t border-base-content/10 pt-6 sm:grid-cols-3">
							{@render field('Region', user.region)}
							{@render field('Division', user.divisionName)}
							{@render field('Subdivision / vACC', user.subdivisionName, membership)}
						</dl>
					</div>
				</div>

				{#if data.vacc}
					<div class="flex w-full max-w-3xl flex-col gap-3">

						<div
							class="overflow-x-auto rounded-xl border border-base-content/10 bg-base-100"
						>
							<table class="table">
								<thead>
									<tr>
										<th class="w-0">CID</th>
										<th>Name</th>
										<th class="w-0">Rating</th>
										{#each positions as position}
											<th>{position}</th>
										{/each}
									</tr>
								</thead>

								<tbody>
									<tr>
										<td>{user.cid}</td>
										<td class="whitespace-nowrap">{user.name}</td>
										<td>
											<span class="badge badge-neutral text-xs">{user.rating ?? '—'}</span>
										</td>

										{#each positions as position}
											<td>
												{#if data.vacc.positions.includes(position)}
													<Check class="text-success" />
												{:else}
													<X class="text-error" />
												{/if}
											</td>
										{/each}
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				{/if}

				{#if data.unavailable}
					<p class="text-center">Your activity is temporarily unavailable. Please try again later.</p>
				{:else if data.activity}
					<div class="stats w-full max-w-3xl border border-base-content/10 bg-base-100">
						<div class="stat">
							<div class="stat-title">Last {data.activity.days} days</div>
							<div class="stat-value text-secondary">{formatDuration(data.activity.totalMinutes)}</div>
						</div>

						<div class="stat">
							<div class="stat-title">Sessions</div>
							<div class="stat-value">{data.activity.sessions.length}</div>
						</div>
					</div>

					{#if data.activity.sessions.length > 0}
						<div class="w-full max-w-3xl overflow-x-auto">
							<table class="table">
								<thead>
									<tr>
										<th>Date</th>
										<th>Position</th>
										<th class="text-right">Duration</th>
									</tr>
								</thead>

								<tbody>
									{#each data.activity.sessions as session}
										<tr>
											<td class="whitespace-nowrap">{formatSessionDate(session.logon)}</td>
											<td>{session.callsign}</td>
											<td class="text-right">{formatDuration(session.minutes)}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}
				{/if}
			{/if}
		</div>
	</section>
</main>
