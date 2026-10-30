import './globals.css';
import { Geist, Geist_Mono } from 'next/font/google';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import JQueryInitializer from './components/JQueryInitializer';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

export const metadata = {
    title: '國立宜蘭大學鐵道暨交通研究社',
    description: '讓大家更認識各式交通工具與道路規劃所使用的技術，尤其是鐵道相關的知識、歷史和發展趨勢。',
    icons: {
        icon: [
            {
                url: '/favicon.png',
                type: 'image/png',
            }
        ],
        apple: [
            {
                url: '/favicon.png',
                type: 'image/png',
            }
        ],
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="zh-TW">
            <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
                <JQueryInitializer />
                <Navbar />
                <main className="min-h-screen pt-20">
                    {children}
                </main>
                <Footer />
            </body>
        </html>
    );
}
