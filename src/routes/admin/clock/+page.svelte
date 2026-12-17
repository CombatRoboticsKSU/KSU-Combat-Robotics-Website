<script lang="ts">
    import '$lib/styles/countdown.css';
	
    import { enhance } from '$app/forms';
	import type { ActionResult, SubmitFunction } from '@sveltejs/kit';

	type Mode = 'datetime' | 'duration';
	type Feedback = { success: boolean; message: string };

	const SUCCESS_CLEAR_MS = 3000;
	const FAILURE_CLEAR_MS = 8000;

	let mode = $state<Mode>('datetime');
	let hours = $state(0);
	let minutes = $state(0);
	let seconds = $state(0);
	let feedback = $state<Feedback | null>(null);

	let durationMs = $derived((hours * 3600 + minutes * 60 + seconds) * 1000);

	let clearTimer: ReturnType<typeof setTimeout> | undefined;

	function showFeedback(success: boolean, message: string) {
		clearTimeout(clearTimer); // a new message replaces and restarts the old timer
		feedback = { success, message };
		clearTimer = setTimeout(
			() => (feedback = null),
			success ? SUCCESS_CLEAR_MS : FAILURE_CLEAR_MS
		);
	}

	// Shared result handler for both forms
	async function onResult({
		result,
		update
	}: {
		result: ActionResult;
		update: (options?: { reset?: boolean }) => Promise<void>;
	}) {
		await update({ reset: false });

		if (result.type === 'success' && result.data?.success) {
			const value = result.data.value as number;
			showFeedback(true, `Countdown set for ${new Date(value).toLocaleString()}.`);
		} else if (result.type === 'failure') {
			showFeedback(false, (result.data?.error as string) ?? 'Something went wrong.');
		} else {
			showFeedback(false, 'Server error occurred.');
		}
	}

	const enhanceDateTime: SubmitFunction = ({ formData }) => {
		const v = formData.get('target');
		if (typeof v === 'string' && v) formData.set('target', new Date(v).toISOString());
		return onResult;
	};

	const enhanceDuration: SubmitFunction = () => onResult;

    type DeviceStatus = {
		status: string;
		uptime: number;
		config?: { mode: Mode; value: number; updatedAt: number } | null;
	};

	let checking = $state(false);
	let deviceStatus = $state<DeviceStatus | null>(null);
	let statusError = $state<string | null>(null);

	const enhanceStatus: SubmitFunction = () => {
		checking = true;
		statusError = null;

		return async ({ result, update }) => {
			await update({ reset: false });
			checking = false;

			if (result.type === 'success' && result.data?.success) {
				deviceStatus = result.data.status as DeviceStatus;
			} else if (result.type === 'failure') {
				deviceStatus = null;
				statusError = (result.data?.error as string) ?? 'Status check failed.';
			} else {
				deviceStatus = null;
				statusError = 'Server error occurred.';
			}
		};
	};
</script>

<svelte:head>
	<title>Count-Down | KSU Combat Robotics</title>
</svelte:head>

<div>
	<div class="page-header">
		<div>
			<h1>Count-Down Device Configuration</h1>
		</div>
	</div>

    <section class="device-status">
        <h2>Device Status</h2>

        <form method="POST" action="?/status" use:enhance={enhanceStatus}>
            <label>
                API key
                <input type="password" name="apiKey" autocomplete="off" required />
            </label>
            <button type="submit" disabled={checking}>
                {checking ? 'Checking…' : 'Check Status'}
            </button>
        </form>

        {#if statusError}
            <p class="error" role="alert">{statusError}</p>
        {/if}

        {#if deviceStatus}
            <dl class="status-info">
                <dt>Status</dt>
                <dd>{deviceStatus.status}</dd>

                <dt>Uptime</dt>
                <dd>{deviceStatus.uptime}s</dd>

                {#if deviceStatus.config}
                    <dt>Mode</dt>
                    <dd>{deviceStatus.config.mode}</dd>

                    <dt>Target</dt>
                    <dd>{new Date(deviceStatus.config.value).toLocaleString()}</dd>

                    <dt>Last updated</dt>
                    <dd>{new Date(deviceStatus.config.updatedAt).toLocaleString()}</dd>
                {:else if deviceStatus.config === null}
                    <dt>Countdown</dt>
                    <dd>Not set yet</dd>
                {:else}
                    <dd class="error">Key not accepted: the device withheld its config.</dd>
                {/if}
            </dl>
        {/if}
    </section>

	<section class="countdown-config">
		<div class="toggle" role="group" aria-label="Countdown input mode">
			<button
				type="button"
				class:active={mode === 'datetime'}
				aria-pressed={mode === 'datetime'}
				onclick={() => (mode = 'datetime')}
			>
				Date &amp; Time
			</button>
			<button
				type="button"
				class:active={mode === 'duration'}
				aria-pressed={mode === 'duration'}
				onclick={() => (mode = 'duration')}
			>
				Duration
			</button>
		</div>

        {#if feedback}
            <p
                class="feedback"
                class:success={feedback.success}
                class:error={!feedback.success}
                role={feedback.success ? 'status' : 'alert'}
            >
                {feedback.message}
            </p>
        {/if}

		{#if mode === 'datetime'}
			<form method="POST" action="?/set_datetime" use:enhance={enhanceDateTime}>
				<label>
					Target date &amp; time
					<input type="datetime-local" name="target" required />
				</label>
				<button type="submit">Start Countdown</button>
			</form>
		{:else}
			<form method="POST" action="?/set_timer" use:enhance={enhanceDuration}>
				<label>
					Hours
					<input type="number" name="hours" min="0" step="1" bind:value={hours} required />
				</label>
				<label>
					Minutes
					<input type="number" name="minutes" min="0" max="59" step="1" bind:value={minutes} required />
				</label>
				<label>
					Seconds
					<input type="number" name="seconds" min="0" max="59" step="1" bind:value={seconds} required />
				</label>
				<button type="submit" disabled={durationMs <= 0}>Start Timer</button>
			</form>
		{/if}
	</section>
</div>