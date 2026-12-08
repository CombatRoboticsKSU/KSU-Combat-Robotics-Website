<script lang="ts">
	import BotWikiPage from '$lib/components/BotWikiPage.svelte';

	let { data } = $props();

	const project = $derived({
		name: data.project.name,
		image: data.project.image,
		description: data.project.about || data.project.description,
		specs: data.project.specs ?? {},
		competitions: [],
		team: data.project.team ?? [],
		galleryImages: data.project.galleryImages ?? [],
		videos: data.project.videos ?? [],
		youtubeLinks: data.project.youtubeLinks ?? [],
		mediaCoverage: data.project.mediaCoverage ?? []
	});
</script>

<svelte:head>
	<title>{data.project.name} | KSU Combat Robotics</title>
	{#if data.project.description}
		<meta name="description" content={data.project.description} />
	{/if}
</svelte:head>

<BotWikiPage bot={project} backLink="/projects" backLabel="Back to Projects" />
