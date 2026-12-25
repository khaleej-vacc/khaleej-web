<script lang="ts">
	import type { PageProps } from './$types';
	import type { Controller } from '$lib/types';

	import { UserRoundSearch, Check, X } from 'lucide-svelte';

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
					<UserRoundSearch size={36} /> ATC Roster
				</div>
			</div>
		</div>

		<!-- Bottom Gradient -->
		<div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-base-300"></div>
	</section>

	<section class="bg-base-300 py-10">
		<div class="container flex min-h-[40vh] flex-col items-center">
			{#snippet rosterTable(controllers: Controller[] | null, emptyText: string)}
				{#if controllers === null}
					<p class="text-center">The roster is temporarily unavailable. Please try again later.</p>
				{:else if controllers.length === 0}
					<p class="text-center">{emptyText}</p>
				{:else}
					<table class="table">
						<thead>
							<tr>
								<th class="w-0">CID</th>
								{#if data.user}
									<th class="w-1/5">Name</th>
								{/if}
								<th class="w-0">Rating</th>
								<th>DEL</th>
								<th>GND</th>
								<th>TWR</th>
								<th>APP</th>
								<th>CTR</th>
							</tr>
						</thead>

						<tbody>
							{#each controllers as controller (controller.cid)}
								<tr>
									<td>{controller.cid}</td>
									{#if data.user}
										<td class="whitespace-nowrap">{controller.name}</td>
									{/if}

									<td class="flex items-center justify-center">
										<span class="badge badge-neutral text-xs">{controller.rating ?? '—'}</span>
									</td>

									{#each ['DEL', 'GND', 'TWR', 'APP', 'CTR'] as const as position}
										<td>
											{#if controller.positions[position]}
												<Check class="text-success" />
											{:else}
												<X class="text-error" />
											{/if}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			{/snippet}

			<div role="tablist" class="tabs tabs-bordered w-full">
				<input type="radio" name="atc_roster_tabs" role="tab" class="tab" aria-label="Residents" checked />
				<div role="tabpanel" class="tab-content overflow-x-auto p-5">
					{@render rosterTable(data.residents, 'No residents found.')}
				</div>

				<input type="radio" name="atc_roster_tabs" role="tab" class="tab" aria-label="Visitors" />
				<div role="tabpanel" class="tab-content overflow-x-auto p-5">
					{@render rosterTable(data.visitors, 'No visitors found.')}
				</div>
			</div>
		</div>
	</section>
</main>
