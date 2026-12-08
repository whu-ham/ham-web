/**
 * @author Claude
 * @version 1.2
 * @date 2026/12/8 11:30:25
 *
 * Browser-only MSW initialization.
 */

'use client';

import { useEffect } from 'react';
import { setupWorker } from 'msw/browser';

import { authHandlers, tokenHandlers } from '@/mocks/handlers';

const worker = setupWorker(...authHandlers, ...tokenHandlers);
let workerReady: ReturnType<typeof worker.start> | undefined;

export default function MswInitializer({ onReady }: { onReady: () => void }) {
	useEffect(() => {
		let active = true;
		// Strict Mode can re-run the effect. MSW 3 does not allow a second start.
		workerReady ??= worker.start({ onUnhandledFrame: 'bypass' });
		void workerReady
			.then(() => {
				if (active) onReady();
			})
			.catch((error: unknown) => {
				if (active)
					console.error('[MSW] Could not start the mock worker', error);
			});

		return () => {
			active = false;
		};
	}, [onReady]);

	return null;
}
