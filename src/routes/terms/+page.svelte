<script lang="ts">
	import LegalPage from '#lib/legal/LegalPage.svelte';
	import { terms } from '#lib/legal/terms.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<LegalPage doc={terms[data.locale]} locale={data.locale} />
