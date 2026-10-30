'use client';

import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import PasswordProtection from '../components/PasswordProtection';

const NewsManager = dynamic(() => import('./NewsManager'), { ssr: false });
const ActivityManager = dynamic(() => import('./ActivityManager'), { ssr: false });
const ExpenseManager = dynamic(() => import('./ExpenseManager'), { ssr: false });
const TodoManager = dynamic(() => import('./TodoManager'), { ssr: false });

export default function AdminPanel() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [activeCategory, setActiveCategory] = useState('website');
    const [activeTab, setActiveTab] = useState('news');

    const websiteTabs = [
        { id: 'news', label: '最新資訊管理', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z' },
        { id: 'activities', label: '活動資訊管理', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { id: 'gallery', label: '活動相簿管理', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    ];

    const clubTabs = [
        { id: 'members', label: '社員管理', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
        { id: 'expenses', label: '經費核銷管理', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
        { id: 'meetings', label: '會議記錄管理', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { id: 'todo', label: '代辦事項管理', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
    ];

    if (!isAuthenticated) {
        return <PasswordProtection onSuccess={() => setIsAuthenticated(true)} />;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* 側邊導覽列 */}
                    <div className="w-full md:w-64 bg-white rounded-lg shadow-md p-4">
                        <div className="mb-6">
                            <h1 className="text-xl font-bold text-gray-800 mb-2">管理後台</h1>
                            <Link href="/" className="text-sm text-gray-600 hover:text-blue-600">
                                ← 返回首頁
                            </Link>
                        </div>
                        
                        {/* 分類選擇 */}
                        <div className="mb-6 space-y-2">
                            <button
                                onClick={() => setActiveCategory('website')}
                                className={`w-full flex items-center px-4 py-3 text-base font-semibold rounded-lg transition-colors duration-200 ${
                                    activeCategory === 'website'
                                        ? 'bg-blue-100 text-blue-700 border-l-4 border-blue-500'
                                        : 'text-gray-700 hover:bg-gray-50 border-l-4 border-transparent'
                                }`}
                            >
                                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                </svg>
                                網站管理
                            </button>
                            <button
                                onClick={() => setActiveCategory('club')}
                                className={`w-full flex items-center px-4 py-3 text-base font-semibold rounded-lg transition-colors duration-200 ${
                                    activeCategory === 'club'
                                        ? 'bg-blue-100 text-blue-700 border-l-4 border-blue-500'
                                        : 'text-gray-700 hover:bg-gray-50 border-l-4 border-transparent'
                                }`}
                            >
                                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                社團管理
                            </button>
                        </div>

                        {/* 功能選單 */}
                        <nav className="space-y-1">
                            {(activeCategory === 'website' ? websiteTabs : clubTabs).map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center px-6 py-2.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                                        activeTab === tab.id
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    <svg
                                        className="w-5 h-5 mr-3"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d={tab.icon}
                                        />
                                    </svg>
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* 主要內容區域 */}
                    <div className="flex-1 bg-white rounded-lg shadow-md p-6">
                        {activeTab === 'news' && <NewsManager />}
                        {activeTab === 'activities' && <ActivityManager />}
                        {activeTab === 'expenses' && <ExpenseManager />}
                        {activeTab === 'gallery' && (
                            <div className="text-center text-gray-500 py-8">
                                活動相簿管理功能開發中...
                            </div>
                        )}
                        {activeTab === 'members' && (
                            <div className="text-center text-gray-500 py-8">
                                社員管理功能開發中...
                            </div>
                        )}
                        {activeTab === 'meetings' && (
                            <div className="text-center text-gray-500 py-8">
                                會議記錄管理功能開發中...
                            </div>
                        )}
                        {activeTab === 'todo' && <TodoManager />}
                    </div>
                </div>
            </div>
        </div>
    );
} 