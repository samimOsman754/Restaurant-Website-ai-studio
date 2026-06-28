import type {Metadata} from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: "L'Étoile Dorée | Fine Dining & Handcrafted Gastronomy",
  description: "An exquisite gourmet restaurant website with interactive menu, online ordering, table reservations, and Firebase authentication.",
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-neutral-950 font-sans antialiased text-neutral-200" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
