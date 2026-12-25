<script lang="ts">
	import type { PageProps } from './$types';

	import { Activity } from 'lucide-svelte';

	import { formatDuration, formatSessionDate } from '$lib/activity';

	import bgImage from '$lib/assets/images/bg.png?enhanced';

	let { data }: PageProps = $props();
</script>

<main class="flex flex-col">
	<section class="relative isolate min-h-[40dvh] bg-cover bg-center bg-no-repeat" style="background-image: url({bgImage});">
		<enhanced:img src={bgImage} alt="Background Image" class="absolute inset-0 -z-20 h-full w-full object-cover object-center" />

		<!-- Background Overlay -->
		<div class="absolute inset-0 -z-10 bg-gradient-to-b from-black/60 via-black/40 to-black/60"></div>

		<div class="container mx-auto">
			<div class="flex min-h-[40dvh] flex-col items-center justify-center">
				<div class="flex items-center gap-2 text-2xl font-bold text-secondary md:text-4xl">
					<Activity size={36} /> My Activity
				</div>
			</div>
		</div>

		<!-- Bottom Gradient -->
		<div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-base-300"></div>
	</section>

	<section class="bg-base-300 py-10">
		<div class="container flex min-h-[40vh] flex-col items-center gap-6">
			{#if !data.user}
				<div class="card card-body w-full max-w-3xl items-center border border-base-content/10 bg-base-100 text-center">
					<p>Log in with your VATSIM account to see your activity.</p>
					<a href="/auth/login?redirect=/atc/activity" data-sveltekit-reload class="btn btn-secondary mt-2">Login with VATSIM</a>
				</div>
			{:else if data.unavailable}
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
		</div>
	</section>
</main>
