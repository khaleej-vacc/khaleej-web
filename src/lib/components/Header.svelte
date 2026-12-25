<script lang="ts">
	import Navbar from './Navbar.svelte';

	let scrollY = $state<number>();
</script>

<svelte:window bind:scrollY />

<header
	class="fixed z-10 w-full border-b border-transparent transition-all"
	class:backdrop-blur-lg={scrollY}
	class:bg-base-300={scrollY}
	class:bg-opacity-70={scrollY}
	class:border-base-content={scrollY}
	class:border-opacity-10={scrollY}
>
	<Navbar />
</header>
