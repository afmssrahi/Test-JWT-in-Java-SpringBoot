'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
	decodeToken,
	getRolesFromToken,
	getToken,
	hasRole,
	removeToken,
} from '../../lib/auth';

export default function MemberPage() {
	const router = useRouter();
	const [msg, setMsg] = useState('Loading...');
	const [tokenInfo, setTokenInfo] = useState(null);

	useEffect(() => {
		const token = getToken();
		if (!token) {
			router.push('/');
			return;
		}
		if (!hasRole(token, 'member')) {
			router.push('/');
			return;
		}

		// Decode token info for display
		const decoded = decodeToken(token);
		setTokenInfo({
			raw: token,
			username: decoded?.sub || '',
			roles: getRolesFromToken(token),
			exp: decoded?.exp
				? new Date(decoded.exp * 1000).toLocaleString()
				: '',
		});

		fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/member`, {
			headers: { Authorization: `Bearer ${token}` },
		})
			.then(async (r) => {
				if (r.ok) {
					const text = await r.text();
					setMsg(text || 'Member area');
				} else {
					console.log('Member API error', r);
					setMsg('Unauthorized or error from backend');
				}
			})
			.catch(() => setMsg('Failed to call backend'));
	}, []);

	return (
		<main className='p-6'>
			<h1 className='text-2xl font-bold mb-4'>Member Dashboard</h1>
			<div className='bg-white p-4 rounded shadow mb-4'>{msg}</div>

			{tokenInfo && (
				<div className='bg-gray-100 p-4 rounded shadow mb-4'>
					<h2 className='font-semibold mb-2'>Token Info</h2>
					<p>
						<strong>Username:</strong> {tokenInfo.username}
					</p>
					<p>
						<strong>Roles:</strong> {tokenInfo.roles.join(', ')}
					</p>
					<p>
						<strong>Expires at:</strong> {tokenInfo.exp}
					</p>
					<p>
						<strong>Raw token:</strong>{' '}
						<code className='break-all'>{tokenInfo.raw}</code>
					</p>
				</div>
			)}

			<div className='mt-4'>
				<button
					onClick={() => {
						removeToken();
						router.push('/');
					}}
					className='bg-gray-800 text-white px-4 py-2 rounded'
				>
					Logout
				</button>
			</div>
		</main>
	);
}
