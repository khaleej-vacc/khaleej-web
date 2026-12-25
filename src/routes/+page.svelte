<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';

	import Events from '$lib/components/Events.svelte';
	import { formatHours } from '$lib/activity';

	import bgImage from '$lib/assets/images/bg.png?enhanced';
	import vatsimLogo from '$lib/assets/images/partners/vatsim.png?enhanced';
	import hawkskullzLogo from '$lib/assets/images/partners/hawkskullz.png?enhanced';
	import gulfSkiesLogo from '$lib/assets/images/partners/gulfskies.png?enhanced';
	import bgVideo from '$lib/assets/images/atc.mp4';

	let { data }: PageProps = $props();

	type Controller = {
		cid: number;
		callsign: string;
		frequency: string;
		facility: number;
		name: string;
		logon_time: string;
	};

	let controllers: Controller[] = $state([]);
	let controllersLoaded = $state(false);
	let controllersError = $state(false);

	const stationNames: Record<string, string> = {
		OTHH_1_TWR: 'Hamad Tower | East',
		OTHH_2_TWR: 'Hamad Tower | West',
		OTBD_1_TWR: 'Doha Tower',
		OTBD_1X_TWR: 'Doha Tower',
		OTBH_TWR: 'Al-Udaid Tower',
		OTHH_1_GND: 'Hamad Ground | East',
		OTHH_2_GND: 'Hamad Ground | Central',
		OTHH_3_GND: 'Hamad Ground | West',
		OTHH_4_GND: 'Hamad Ground | Overflow',
		OTHH_5_GND: 'Hamad Ground | Planner',
		OTBD_GND: 'Doha Ground',
		OTHH_DEL: 'Hamad Clearance Delivery',

		OTDF_N1_CTR: 'Doha Control | North Sector',
		OTDF_N2_CTR: 'Doha Control | North High Sector',
		OTDF_S_CTR: 'Doha Control | South Sector',

		DOH_R1_APP: 'Doha Radar | North Sector',
		DOH_R2_APP: 'Doha Radar | South Sector',
		DOH_A1_APP: 'Doha Approach | West Sector',
		DOH_A2_APP: 'Doha Approach | East Sector',
		DOH_F1_APP: 'Doha Director | East Sector',
		DOH_F2_APP: 'Doha Director | West Sector',
		DOH_F3_APP: 'Doha Final Monitor Control',
		DOH_MIL_APP: 'Doha Military Director',

		OBBI_TWR: 'Bahrain Tower',
		OBBS_TWR: 'Isa-Airbase Tower',
		OBKH_TWR: 'Sakhir Tower',
		OBBI_GND: 'Bahrain Ground',
		OBBI_DEL: 'Bahrain Delivery',
		OBBI_APP: 'Bahrain Approach',
		OBBI_DEP: 'Bahrain Approach | Departure/Director',
		OBBS_APP: 'Isa-Airbase Approach Radar',

		OBBB_1_CTR: 'Bahrain Radar | Central Super',
		OBBB_CH_CTR: 'Bahrain Radar | Central High Sector',
		OBBB_CL_CTR: 'Bahrain Radar | Central Low Sector',
		OBBB_2_CTR: 'Bahrain Radar | North High Sector',
		OBBB_N_CTR: 'Bahrain Radar | North Low Sector'
	};

	onMount(() => {
		let disposed = false;
		let updating = false;

		async function updateControllers() {
			if (updating) return;

			updating = true;

			try {
				const response = await fetch(
					'https://data.vatsim.net/v3/vatsim-data.json'
				);

				if (!response.ok) {
					throw new Error('Failed to fetch VATSIM data');
				}

				const vatsimData = await response.json();

				if (!Array.isArray(vatsimData.controllers)) {
					throw new Error('Invalid VATSIM controller data');
				}

				const activeControllers: Controller[] =
					vatsimData.controllers
						.filter((controller: Controller) => {
							const callsign =
								controller.callsign.toUpperCase();

							return (
								controller.facility !== 0 &&
								(
									callsign.startsWith('OT') ||
									callsign.startsWith('OB') ||
									callsign.startsWith('DOH')
								)
							);
						})
						.sort((a: Controller, b: Controller) =>
							a.callsign.localeCompare(b.callsign)
						);

				if (!disposed) {
					controllers = activeControllers;
					controllersLoaded = true;
					controllersError = false;
				}
			} catch (error) {
				console.error(
					'Failed to load active VATSIM controllers:',
					error
				);

				if (!disposed) {
					controllersError = true;
				}
			} finally {
				updating = false;
			}
		}

		void updateControllers();

		const interval = setInterval(() => {
			void updateControllers();
		}, 60_000);

		return () => {
			disposed = true;
			clearInterval(interval);
		};
	});

	function getFacilityName(facility: number): string {
		const facilities: Record<number, string> = {
			0: 'Observer',
			1: 'Flight Service Station',
			2: 'Clearance Delivery',
			3: 'Ground',
			4: 'Tower',
			5: 'Approach',
			6: 'Enroute'
		};

		return facilities[facility] ?? 'ATC';
	}

	function getTimeOnline(logonTime: string): string {
		const elapsed = Math.max(
			0,
			Math.floor((Date.now() - new Date(logonTime).getTime()) / 1000)
		);

		const hours = Math.floor(elapsed / 3600);
		const minutes = Math.floor((elapsed % 3600) / 60);

		if (hours > 0) {
			return `${hours}h ${minutes}m`;
		}

		return `${minutes}m`;
	}
</script>

<svelte:head>
	<title>Khaleej vACC</title>
	<meta
		name="description"
		content="Explore the virtual skies of Bahrain and Qatar with Khaleej vACC on VATSIM. View upcoming events and active air traffic controllers."
	/>
</svelte:head>

{#snippet sectionHeader(title: string)}
	<div class="border-b border-base-content/10 pb-4">
		<h2 class="text-2xl font-semibold md:text-3xl">{title}</h2>
	</div>
{/snippet}

<main class="flex flex-col font-ubuntu">
	<!-- Hero -->
	<section class="relative isolate flex min-h-dvh flex-col overflow-hidden">
		<!-- Background Video -->
		<video
			src={bgVideo}
			autoplay
			muted
			loop
			playsinline
			class="absolute inset-0 -z-20 h-full w-full object-cover object-center"
		></video>

		<div
			class="absolute inset-0 -z-10 bg-gradient-to-b from-black/60 via-black/40 to-base-300"
		></div>

		<div class="container mx-auto flex flex-1 flex-col justify-center px-5 py-24">
			<p class="text-lg text-base-content/80 drop-shadow md:text-2xl">
				Welcome to the
			</p>

			<h1
				class="mt-1 text-5xl font-bold tracking-tight text-secondary drop-shadow-lg md:text-7xl"
			>
				Khaleej vACC
			</h1>

			<p class="mt-4 max-w-lg text-base-content/80 drop-shadow">
				Explore the virtual skies of Bahrain and Qatar with Khaleej vACC on
				VATSIM. Experience realistic air traffic control and piloting with
				our community.
			</p>

			<div class="mt-8 flex flex-wrap gap-3">
				<a href="/join" class="btn btn-secondary">Join Us</a>
				<a href="/events" class="btn btn-outline border-white/40 text-white hover:border-white hover:bg-white hover:text-black">
					View Events
				</a>
			</div>
		</div>
	</section>

	<!-- Active Controllers -->
	<section class="bg-base-300 py-16 md:py-20">
		<div class="container mx-auto flex flex-col gap-8 px-5">
			{@render sectionHeader('Activity')}

			{#if data.monthHours}
				<div
					class="rounded-xl border border-base-content/10 bg-base-100 p-6 sm:p-8"
				>
					<div>
						<p
							class="text-xs font-medium tracking-wider text-base-content/60 uppercase"
						>
							Hours controlled in {data.monthHours.month}
						</p>

						<p
							class="mt-1 text-5xl font-bold text-secondary tabular-nums"
						>
							{formatHours(data.monthHours.total)}
						</p>
					</div>

				</div>
			{/if}


			{#if !controllersLoaded}
				<p class="py-6 text-center text-base-content/60">
					{controllersError
						? 'Controller data is temporarily unavailable. Retrying shortly.'
						: 'Loading active controllers...'}
				</p>
			{:else if controllers.length === 0}
				<p class="py-6 text-center text-base-content/60">
					There are currently no active controllers online.
				</p>
			{:else}
				<ul
					class="divide-y divide-base-content/10 overflow-hidden rounded-xl border border-base-content/10 bg-base-100"
				>
					{#each controllers as controller (controller.callsign)}
						<li>
							<a
								href={`http://stats.vatsim.net/stats/${controller.cid}`}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`View VATSIM statistics for ${controller.callsign}`}
								class="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-base-200"
							>
								<div class="min-w-0 flex-1">
									<p class="font-semibold tracking-wide break-words">
										{controller.callsign}
									</p>

									<p class="truncate text-sm text-base-content/60">
										{stationNames[controller.callsign] ??
											getFacilityName(controller.facility)}
									</p>
								</div>

								<p class="font-semibold text-secondary tabular-nums">
									{controller.frequency}
									<span class="text-sm font-normal text-base-content/50">MHz</span>
								</p>

								<p
									class="hidden w-24 text-right text-sm text-base-content/60 tabular-nums sm:block"
								>
									{getTimeOnline(controller.logon_time)}
								</p>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</section>

	<!-- Upcoming Events -->
	<section class="bg-base-300 pb-16 md:pb-20">
		<div class="container mx-auto flex flex-col gap-8 px-5">
			{@render sectionHeader('Upcoming Events')}

			{#if data.events && data.events.length > 0}
				<Events events={data.events} />
			{:else}
				<p class="py-6 text-center text-base-content/60">
					There are currently no upcoming events.
				</p>
			{/if}
		</div>
	</section>

	<!-- Our Partners -->
	<section class="border-t border-base-content/10 bg-base-300 py-16">
		<div class="container mx-auto flex flex-col gap-8 px-5">
			{@render sectionHeader('Our Partners')}

			<div
				class="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-80"
			>
				<a
					href="https://vatsim.net/"
					target="_blank"
					rel="noopener noreferrer"
					aria-label="VATSIM"
					class="transition-opacity hover:opacity-60"
				>
					<enhanced:img src={vatsimLogo} alt="VATSIM" class="h-20 w-auto" />
				</a>

				<enhanced:img
					src={hawkskullzLogo}
					alt="Hawkskullz"
					class="h-28 w-auto"
				/>

				<a
					href="https://www.gulfskiesvirtual.org/"
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Gulf Skies Virtual Airlines"
					class="transition-opacity hover:opacity-60"
				>
					<enhanced:img
						src={gulfSkiesLogo}
						alt="Gulf Skies Virtual Airlines"
						class="h-16 w-auto"
					/>
				</a>
			</div>
		</div>
	</section>
</main>
