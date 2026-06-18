import './globals.css';

export const metadata = {
  title: 'Jason Gonsalves - Portfolio',
  description: 'Portfolio of Jason Gonsalves, Full Stack Developer & Blockchain Enthusiast',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
