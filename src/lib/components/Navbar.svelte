<script lang="ts">
	import {
		// Getting Started
		Rocket,
		Star,
		UserPlus,
		GraduationCap,

		// Pilots
		Plane,
		PlaneTakeoffIcon,
		CalendarHeart,
		CalendarPlus,
		Map,

		// Controllers
		Radar,
		Rss,
		UserRoundSearch,
		HeadsetIcon,
		CircleFadingArrowUp,
		// UserRoundCheck,
		BookText,

		// About
		Info,
		UsersRound,
		HeartHandshake,
		Mails,
		Headset,

		// Mobile
		Menu,

		// Auth
		LogIn,
		LogOut,
		UserRound
	} from 'lucide-svelte';
	import { page } from '$app/state';

	const onclick = (e: any) => {
		for (const details of document.querySelectorAll('details')) {
			if (!details.querySelector('summary')?.contains(e.target)) details.open = false;
		}
	};
</script>

<svelte:document {onclick} />

<!-- Drawer Wrapper -->
<div class="drawer drawer-end">
	<!-- Drawer Toggle -->
	<input id="mobile-drawer" type="checkbox" class="drawer-toggle" />

	<div class="drawer-content flex flex-col">
		<div class="navbar bg-transparent px-8">
			<div class="navbar-start">
				<a href="/" aria-label="Home" class="transition-opacity hover:opacity-50">
					<enhanced:img src="../assets/images/logo_khaleej.png" alt="Logo" class="h-32 w-32" />
				</a>
			</div>

			<div class="navbar-center hidden lg:inline-flex">
				<ul class="menu menu-horizontal gap-1 px-1">
					<li>
						<details>
							<summary class="hover:bg-base-content/10">
								<Rocket size={20} /> Getting Started
							</summary>

							<ul class="menu menu-vertical rounded-box border border-base-content/10 bg-base-200 shadow-lg">
								<li><a href="/new"><Star size={20} />New to VATSIM</a></li>
								<li><a href="/join"><UserPlus size={20} />Control with Khaleej</a></li>
							</ul>
						</details>
					</li>

					<li>
						<details>
							<summary class="hover:bg-base-content/10">
								<Plane size={20} /> Pilots
							</summary>

							<ul class="menu menu-vertical min-w-max rounded-box border border-base-content/10 bg-base-200 shadow-lg">
								<li><a href="/events"><CalendarHeart size={20} />Events</a></li>
								<li><a href="/charts"><Map size={20} />Airport Information</a></li>
								<li><a href="/atc/feedback"><Rss size={20} />ATC Feedback</a></li>
								<li><a href="https://vdgs.vatsimspain.es/vdgs/index.php" target="_blank"><PlaneTakeoffIcon size={20} />VDGS Dashboard</a></li>
							</ul>
						</details>
					</li>

					<li>
						<details>
							<summary class="hover:bg-base-content/10">
								<HeadsetIcon size={20} /> Controllers
							</summary>

							<ul class="menu menu-vertical min-w-max rounded-box border border-base-content/10 bg-base-200 shadow-lg">
								<li><a href="https://hq.vatsim.me/bookings/create" target="_blank"><CircleFadingArrowUp size={20} />Position Booking</a></li>
								<li><a href="https://docs.khaleejvacc.net/" target="_blank"><BookText size={20} />Documentation</a></li>
								<li><a href="/sectorfiles"><UserRoundSearch size={20} />Sector Files</a></li>
								<li><a href="/atc/roster"><UserRoundSearch size={20} />Controller Roster</a></li>
							</ul>
						</details>
					</li>

					<li>
						<details>
							<summary class="hover:bg-base-content/10">
								<Info size={20} /> About
							</summary>

							<ul class="menu menu-vertical min-w-max rounded-box border border-base-content/10 bg-base-200 shadow-lg">
								<li><a href="/staff"><UsersRound size={20} />Our Team</a></li>
								<li><a href="/policies"><HeartHandshake size={20} />Policies</a></li>
								<li><a href="/contact"><Mails size={20} />Contact Us</a></li>
							</ul>
						</details>
					</li>
				</ul>
			</div>

			<div class="navbar-end hidden lg:inline-flex">
				<div class="inline-flex flex-row items-center gap-2">
					{#if page.data.user}
						<ul class="menu menu-horizontal px-1">
							<li>
								<details>
									<summary class="hover:bg-base-content/10">{page.data.user.firstName ?? page.data.user.name.split(' ')[0]} ({page.data.user.cid})</summary>

									<ul class="menu menu-vertical min-w-max rounded-box border border-base-content/10 bg-base-200 shadow-lg">
										<li><a href="/profile"><UserRound size={20} />My Profile</a></li>
										<li>
											<form method="POST" action="/auth/logout" class="p-0">
												<button type="submit" class="flex w-full items-center gap-2 px-4 py-2"><LogOut size={20} />Log out</button>
											</form>
										</li>
									</ul>
								</details>
							</li>
						</ul>
					{:else}
						<a href="/auth/login?redirect={encodeURIComponent(page.url.pathname)}" data-sveltekit-reload class="btn btn-ghost hover:bg-base-content/10"><LogIn size={20} />Login</a>
					{/if}
					<a href="/join" class="btn btn-outline btn-secondary">Join Now</a>
				</div>
			</div>

			<div class="navbar-end lg:hidden">
				<label for="mobile-drawer" class="btn btn-square btn-ghost hover:bg-base-content/10">
					<Menu size={28} />
				</label>
			</div>
		</div>
	</div>

	<div class="drawer-side">
		<label for="mobile-drawer" aria-label="close sidebar" class="drawer-overlay"></label>

		<ul class="menu min-h-full w-80 bg-base-200 p-4">
			<li class="menu-title">Getting Started</li>
			<li><a href="/new"><Star size={20} />New to VATSIM</a></li>
			<li><a href="/join"><UserPlus size={20} />Join Khaleej</a></li>
			<li><a href="/atc/training"><GraduationCap size={20} />ATC Training</a></li>

			<li class="menu-title">Pilots</li>
			<li><a href="/events"><CalendarHeart size={20} />Events</a></li>
			<li><a href="/atc/feedback"><Rss size={20} />ATC Feedback</a></li>
			<li><a href="/events/booking"><CalendarPlus size={20} />Event Booking</a></li>
			<li><a href="/charts"><Map size={20} />Airport Information</a></li>

			<li class="menu-title">Controllers</li>
			<li><a href="/atc/roster"><UserRoundSearch size={20} />ATC Roster</a></li>
			<li><a href="https://docs.khaleejvacc.net/" target="_blank"><BookText size={20} />Documentation</a></li>

			<li class="menu-title">Account</li>
			{#if page.data.user}
				<li class="px-4 py-2 text-sm opacity-70">{page.data.user.firstName ?? page.data.user.name.split(' ')[0]} ({page.data.user.cid})</li>
				<li><a href="/profile"><UserRound size={20} />My Profile</a></li>
				<li>
					<form method="POST" action="/auth/logout" class="p-0">
						<button type="submit" class="flex w-full items-center gap-2 px-4 py-2"><LogOut size={20} />Log out</button>
					</form>
				</li>
			{:else}
				<li><a href="/auth/login?redirect={encodeURIComponent(page.url.pathname)}" data-sveltekit-reload><LogIn size={20} />Login with VATSIM</a></li>
			{/if}

			<li class="menu-title">About</li>
			<li><a href="/staff"><UsersRound size={20} />Staff</a></li>
			<li><a href="/policies"><HeartHandshake size={20} />Policies</a></li>
			<li><a href="/contact"><Mails size={20} />Contact</a></li>
			<li><a href="https://hq.vatsim.me/" target="_blank"><Headset size={20} />HQ</a></li>
		</ul>
	</div>
</div>

<style lang="postcss">
	@media (hover: hover) {
		@supports (color: oklch(0% 0 0)) {
			:where(.menu li:not(.menu-title, .disabled) > *:not(ul, details, .menu-title)):not(.active, .btn):hover {
				@apply bg-secondary;
			}
		}
	}

	.menu li > *:not(ul, .menu-title, details, .btn):active,
	.menu li > *:not(ul, .menu-title, details, .btn).active,
	.menu li > details > summary:active {
		@apply bg-secondary;
		@apply text-white;
	}
</style>
