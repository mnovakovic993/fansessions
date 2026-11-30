import './globals.css';

export const metadata = {
  title: 'Made For You',
  description: 'Personal videos, voice messages and photos that fans order and pay for on Fanvue.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
