import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { COUNTER_DEVICE_HOST, B_TOKEN } from '$env/static/public';

/**
 * @param mode: datetime|duration
 * @param value: stored time value in milliseconds since midnight, January 1, 1970 UTC
 */
type CounterData = {
    mode: string;
    value: number;
};

type DeviceStatus = {
	status: string;
	uptime: number;
	config?: { mode: 'datetime' | 'duration'; value: number; updatedAt: number } | null;
};

async function SendToDevice(data: CounterData) {
    return fetch(`http://${COUNTER_DEVICE_HOST}:3000/api/update`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${B_TOKEN}`
		},
		body: JSON.stringify(data),
		signal: AbortSignal.timeout(5000) // don't hang if the rhost is offline
	})
		.then(async (res) => {
			const body = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(`${res.status}: ${body.error ?? res.statusText}`);
			return { success: true, message: 'Sent Successfully', data: body };
		})
		.catch((err: Error) => {
			console.error('[-] Update failed:', err.message);
			return { success: false, message: err.message, data: null };
		});
}

export const actions = {
	set_datetime: async ({ request }) => {
		const data = await request.formData();
		const raw = data.get('target');

		if (typeof raw !== 'string' || !raw) {
			return fail(400, { mode: 'datetime' as const, error: 'Pick a date and time.' });
		}

		const target = new Date(raw).getTime();
		if (Number.isNaN(target)) {
			return fail(400, { mode: 'datetime' as const, error: 'Invalid date.' });
		}
		if (target <= Date.now()) {
			return fail(400, { mode: 'datetime' as const, error: 'Time must be in the future.' });
		}

		const d_data = { mode: 'datetime' as const, value: target };
        return await SendToDevice(d_data);
	},

	set_timer: async ({ request }) => {
		const data = await request.formData();
		const [h, m, s] = ['hours', 'minutes', 'seconds'].map((k) => Number(data.get(k)));

		const valid = [h, m, s].every((n) => Number.isInteger(n) && n >= 0);
		if (!valid || m > 59 || s > 59) {
			return fail(400, { mode: 'duration' as const, error: 'Enter valid whole numbers.' });
		}

		const ms = (h * 3600 + m * 60 + s) * 1000;
		if (ms <= 0) {
			return fail(400, { mode: 'duration' as const, error: 'Duration must be greater than zero.' });
		}

		const target = Date.now() + ms;
		const d_data = { mode: 'duration' as const, value: target };
        return await SendToDevice(d_data);
	},

    status: async ({ request }) => {
        const form = await request.formData();
        const key = form.get('apiKey');

        if (typeof key !== 'string' || !key.trim()) {
            return fail(400, { error: 'Enter an API key.' });
        }

        try {
            const res = await fetch(`http://${COUNTER_DEVICE_HOST}:3000/api/health`, {
                headers: { Authorization: `Bearer ${key.trim()}` },
                signal: AbortSignal.timeout(5000)
            });
            if (!res.ok) return fail(502, { error: `Device responded ${res.status}.` });

            const body = await res.json();
            return { success: true, status: body as DeviceStatus };
        } catch (err) {
            console.error('[-] Status check failed:', err);
            return fail(502, { error: 'Could not reach the counter device.' });
        }
    },
} satisfies Actions;