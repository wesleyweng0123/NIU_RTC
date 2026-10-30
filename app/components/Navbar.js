'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import $ from 'jquery';

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMounted(true);
        
        // 使用 jQuery 優化滾動效果
        $(window).on('scroll', function() {
            if ($(window).scrollTop() > 50) {
                $('nav').addClass('shadow-lg');
            } else {
                $('nav').removeClass('shadow-lg');
            }
        });

        // 優化移動端選單動畫
        $('.mobile-menu').hide();
        $('.menu-toggle').on('click', function() {
            $('.mobile-menu').slideToggle(300);
        });

        // 平滑滾動到錨點
        $('a[href^="#"]').on('click', function(e) {
            e.preventDefault();
            const target = $(this.hash);
            if (target.length) {
                $('html, body').animate({
                    scrollTop: target.offset().top - 70
                }, 500);
            }
        });

        return () => {
            $(window).off('scroll');
            $('.menu-toggle').off('click');
            $('a[href^="#"]').off('click');
        };
    }, []);

    const navItems = [
        { href: '/bus-dynamic', label: '公車動態', highlight: true },
        { href: '/about', label: '關於社團' },
        { href: '/activities', label: '活動資訊' },
        { href: '/knowledge', label: '交通知識' },
        { href: '/gallery', label: '活動相簿' },
        { href: '/join', label: '加入我們' },
    ];

    // 在客戶端渲染之前返回一個佔位符
    if (!mounted) {
        return (
            <nav className="bg-gradient-to-r from-blue-800 to-blue-600 text-white fixed w-full top-0 z-50">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-white" />
                            <div className="h-8 w-64 bg-white/20 rounded" />
                        </div>
                        <div className="hidden md:flex space-x-8">
                            <Link href="/" className="text-gray-700 hover:text-blue-600">
                                首頁
                            </Link>
                            <Link href="/news" className="text-gray-700 hover:text-blue-600">
                                最新資訊
                            </Link>
                            <Link href="/about" className="text-gray-700 hover:text-blue-600">
                                關於社團
                            </Link>
                            <Link href="/activities" className="text-gray-700 hover:text-blue-600">
                                活動資訊
                            </Link>
                            <Link href="/knowledge" className="text-gray-700 hover:text-blue-600">
                                交通知識
                            </Link>
                            <Link href="/gallery" className="text-gray-700 hover:text-blue-600">
                                活動相簿
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>
        );
    }

    return (
        <nav className="bg-gradient-to-r from-blue-800 to-blue-600 text-white fixed w-full top-0 z-50 transition-all duration-300">
            <div className="container mx-auto px-4 py-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <div className="relative h-10 w-10">
                            <Image
                                src="/logo.png"
                                alt="社徽"
                                fill
                                className="rounded-full object-contain"
                                priority
                            />
                        </div>
                        <Link href="/" className="text-xl md:text-3xl font-bold hover:text-gray-200 transition duration-300">
                            國立宜蘭大學鐵道暨交通研究社
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex space-x-8 items-center">
                        <Link
                            href="/bus-dynamic"
                            className={`text-xl hover:text-gray-200 transition duration-300 px-4 py-2 rounded-lg ${
                                pathname === '/bus-dynamic' 
                                    ? 'font-bold bg-blue-700' 
                                    : 'font-semibold bg-blue-800/50'
                            }`}
                        >
                            公車動態
                        </Link>
                        <Link
                            href="/news"
                            className={`text-xl hover:text-gray-200 transition duration-300 ${pathname === '/news' ? 'font-bold' : 'font-semibold'}`}
                        >
                            最新資訊
                        </Link>
                        <Link
                            href="/about"
                            className={`text-xl hover:text-gray-200 transition duration-300 ${pathname === '/about' ? 'font-bold' : 'font-semibold'}`}
                        >
                            關於社團
                        </Link>
                        <Link
                            href="/activities"
                            className={`text-xl hover:text-gray-200 transition duration-300 ${pathname === '/activities' ? 'font-bold' : 'font-semibold'}`}
                        >
                            活動資訊
                        </Link>
                        <Link
                            href="/knowledge"
                            className={`text-xl hover:text-gray-200 transition duration-300 ${pathname === '/knowledge' ? 'font-bold' : 'font-semibold'}`}
                        >
                            交通知識
                        </Link>
                        <Link
                            href="/gallery"
                            className={`text-xl hover:text-gray-200 transition duration-300 ${pathname === '/gallery' ? 'font-bold' : 'font-semibold'}`}
                        >
                            活動相簿
                        </Link>
                        <Link
                            href="/join"
                            className={`text-xl hover:text-gray-200 transition duration-300 ${pathname === '/join' ? 'font-bold' : 'font-semibold'}`}
                        >
                            加入我們
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="menu-toggle md:hidden p-2 rounded-md text-white hover:text-gray-200 focus:outline-none"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        <svg
                            className="h-6 w-6"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            {isMenuOpen ? (
                                <path d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Navigation */}
                <div className={`mobile-menu md:hidden mt-4 ${isMenuOpen ? 'block' : 'hidden'}`}>
                    <div className="space-y-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`block px-3 py-2 text-white hover:text-gray-200 transition duration-300 ${
                                    pathname === item.href 
                                        ? 'font-bold bg-blue-700' 
                                        : item.highlight 
                                            ? 'bg-blue-800/50' 
                                            : ''
                                }`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </nav>
    );
} 