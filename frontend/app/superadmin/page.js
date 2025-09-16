'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getToken, hasRole, removeToken } from '../../lib/auth';

export default function SuperAdminPage() {
	const router = useRouter();
	const [msg, setMsg] = useState('Loading...');

	useEffect(() => {
		const token = getToken();
		if (!token) {
			router.push('/');
			return;
		}
		if (!hasRole(token, 'superadmin')) {
			router.push('/');
			return;
		}

		fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/superadmin`, {
			headers: { Authorization: `Bearer ${token}` },
		})
			.then(async (r) => {
				if (r.ok) {
					const text = await r.text();
					setMsg(text || 'SuperAdmin area');
				} else {
					setMsg('Unauthorized or error from backend');
				}
			})
			.catch(() => setMsg('Failed to call backend'));
	}, []);

	return (
		<main className='p-6'>
			<h1 className='text-2xl font-bold mb-4'>Super Admin Dashboard</h1>
			<div className='bg-white p-4 rounded shadow'>{msg}</div>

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
