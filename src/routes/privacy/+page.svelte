<script lang="ts">
	import LegalPage from '#lib/legal/LegalPage.svelte';
	import { privacy } from '#lib/legal/privacy.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<LegalPage doc={privacy[data.locale]} locale={data.locale} />
