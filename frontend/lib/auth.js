import jwt_decode from 'jwt-decode';

export function getToken() {
	if (typeof window === 'undefined') return null;
	return localStorage.getItem('token');
}
export function saveToken(token) {
	if (typeof window === 'undefined') return;
	localStorage.setItem('token', token);
}
export function removeToken() {
	if (typeof window === 'undefined') return;
	localStorage.removeItem('token');
}

export function decodeToken(token) {
	try {
		return jwt_decode(token);
	} catch {
		return null;
	}
}

/**
 * Returns normalized roles array, e.g.:
 *  "ROLE_MEMBER" -> "member"
 *  "ROLE_SUPER_ADMIN" -> "superadmin"
 * If token is missing or invalid -> []
 */
export function getRolesFromToken(token) {
	const decoded = decodeToken(token);
	if (!decoded) return [];
	const claim = decoded.roles || decoded.role || decoded.roles; // backend uses "roles"
	if (!claim) return [];
	return String(claim)
		.split(',')
		.map((r) => r.trim())
		.filter(Boolean)
		.map((r) =>
			r
				.replace(/^ROLE_/, '')
				.toLowerCase()
				.replace(/_/g, '')
		);
}

export function hasRole(token, role) {
	if (!token) return false;
	return getRolesFromToken(token).includes(role.toLowerCase());
}
