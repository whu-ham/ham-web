/**
 * @author Claude
 * @version 1.4
 * @date 2026/12/8 11:30:25
 *
 * Shared app providers. Browser mocks start only when explicitly enabled.
 */

'use client';

import dynamic from 'next/dynamic';
import { ReactNode, useCallback, useState } from 'react';
import { SSRProvider } from 'react-aria';
import { Toaster } from 'react-hot-toast';

const isMswEnabled = process.env.NEXT_PUBLIC_ENABLE_MSW === 'true';
// MSW 3's browser entry point excludes Node, including the Client Component SSR graph.
const MswInitializer = dynamic(() => import('@/mocks/browser'), { ssr: false });

export const Providers = ({ children }: { children: ReactNode }) => {
	const [mswReady, setMswReady] = useState(!isMswEnabled);
	const markMswReady = useCallback(() => setMswReady(true), []);

	return (
		<>
			{isMswEnabled && <MswInitializer onReady={markMswReady} />}
			{mswReady && (
				<SSRProvider>
					{children}
					<Toaster />
				</SSRProvider>
			)}
		</>
	);
};
