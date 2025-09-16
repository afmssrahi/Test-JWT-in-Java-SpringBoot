import './globals.css';

export const metadata = {
	title: 'Role-based Next.js Frontend',
	description: 'Simple UI to test Spring Boot JWT backend',
};

export default function RootLayout({ children }) {
	return (
		<html lang='en'>
			<body>{children}</body>
		</html>
	);
}
