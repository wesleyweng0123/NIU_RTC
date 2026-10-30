'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Footer() {
    const [mounted, setMounted] = useState(false);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    useEffect(() => {
        setMounted(true);
    }, []);

    // 在客戶端渲染之前返回一個佔位符
    if (!mounted) {
        return (
            <footer className="bg-gray-800 text-white">
                <div className="container mx-auto px-4 py-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="h-32 bg-gray-700/50 rounded animate-pulse" />
                        <div className="h-32 bg-gray-700/50 rounded animate-pulse" />
                        <div className="h-32 bg-gray-700/50 rounded animate-pulse" />
                    </div>
                </div>
            </footer>
        );
    }

    return (
        <footer className="bg-gray-800 text-white">
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* 關於我們 */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4">國立宜蘭大學鐵道暨交通研究社</h3>
                        <p className="text-gray-300">
                            宜鐵百年 載夢成篇<br />
                            鐵研始年 興路共延<br />
                            讓我們並行那不曾交會的遠途
                        </p>
                    </div>

                    {/* 快速連結 */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4">快速連結</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/about" className="text-gray-300 hover:text-white">
                                    關於社團
                                </Link>
                            </li>
                            <li>
                                <Link href="/activities" className="text-gray-300 hover:text-white">
                                    活動資訊
                                </Link>
                            </li>
                            <li>
                                <Link href="/knowledge" className="text-gray-300 hover:text-white">
                                    交通知識
                                </Link>
                            </li>
                            <li>
                                <Link href="/gallery" className="text-gray-300 hover:text-white">
                                    活動相簿
                                </Link>
                            </li>
                            <li>
                                <Link href="/join" className="text-gray-300 hover:text-white">
                                    加入我們
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* 聯絡資訊 */}
                    <div>
                        <h3 className="text-lg font-semibold mb-4">聯絡資訊</h3>
                        <ul className="space-y-2 text-gray-300">
                            <li>Email: aca35@ems.niu.edu.tw</li>
                            <li>社團辦公室: 學生活動中心 513室</li>
                            <li>地址: 宜蘭縣宜蘭市神農路一段1號 (宜蘭大學神農校區)</li>
                        </ul>
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-700">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <p className="text-gray-300">
                            &copy; {currentYear} 國立宜蘭大學鐵道暨交通研究社. All rights reserved.
                        </p>
                        <Link
                            href="/admin"
                            className="mt-4 md:mt-0 px-4 py-2 text-white rounded-md hover:bg-white/10 transition duration-300"
                        >
                            管理網頁
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
} 