'use client';
import { useState } from 'react';
import { getRolesFromToken, saveToken } from '../lib/auth';

export default function LoginPage() {
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [err, setErr] = useState('');
	const [success, setSuccess] = useState('');
	const [loading, setLoading] = useState(false);

	const routeByRole = (roles) => {
		if (!roles || roles.length === 0) return '/member';
		const r = roles[0];
		return r === 'superadmin' ? '/superadmin' : `/${r}`;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setErr('');
		setSuccess('');
		setLoading(true);

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ username, password }),
				}
			);

			if (!res.ok) {
				const t = await res.text();
				throw new Error(t || 'Login failed');
			}

			const data = await res.json();
			const token = data.token;
			if (!token) throw new Error('No token in response');

			saveToken(token);
			const roles = getRolesFromToken(token);

			setSuccess('Login successful! Redirecting...');
			setLoading(false);

			// Redirect after short delay to show success message
			setTimeout(() => {
				window.location.href = routeByRole(roles);
			}, 1000);
		} catch (e) {
			setErr(e.message || 'Login error');
			setLoading(false);
		}
	};

	return (
		<main className='flex h-screen items-center justify-center p-4'>
			<form
				onSubmit={handleSubmit}
				className='w-full max-w-md bg-white p-6 rounded shadow'
			>
				<h1 className='text-2xl font-semibold mb-4 text-center'>
					Login
				</h1>

				{err && <div className='text-red-600 mb-3 text-sm'>{err}</div>}
				{success && (
					<div className='text-green-600 mb-3 text-sm'>
						{success} <br />
						Logged in as: <strong>{username}</strong> <br />
						Roles:{' '}
						{getRolesFromToken(localStorage.getItem('token')).join(
							', '
						)}
					</div>
				)}

				<input
					className='w-full p-2 mb-3 border rounded'
					placeholder='username'
					value={username}
					onChange={(e) => setUsername(e.target.value)}
				/>
				<input
					className='w-full p-2 mb-3 border rounded'
					type='password'
					placeholder='password'
					value={password}
					onChange={(e) => setPassword(e.target.value)}
				/>
				<button
					type='submit'
					className='w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700'
					disabled={loading}
				>
					{loading ? 'Signing in...' : 'Sign in'}
				</button>

				<p className='mt-4 text-sm text-center text-gray-600'>
					Demo users:{' '}
					<span className='font-medium'>
						member, manager, admin, superadmin
					</span>{' '}
					(password: <span className='font-medium'>pass123</span>)
				</p>
			</form>
		</main>
	);
}
