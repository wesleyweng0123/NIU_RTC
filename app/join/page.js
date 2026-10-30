'use client';
import { useState, useEffect } from 'react';
import $ from 'jquery';

export default function Join() {
    const [activeTab, setActiveTab] = useState('member'); // 'member' 或 'officer'

    useEffect(() => {
        // 使用 jQuery 優化頁面動畫
        $(document).ready(function() {
            // 淡入效果
            $('.fade-in').hide().fadeIn(1000);

            // 調整 iframe 高度
            const adjustIframeHeight = () => {
                const iframe = document.querySelector('iframe');
                if (iframe) {
                    iframe.style.height = '100vh';
                }
            };

            // 監聽 iframe 載入完成
            $('iframe').on('load', adjustIframeHeight);
            // 初始調整
            adjustIframeHeight();
        });
    }, []);

    return (
        <div className="container mx-auto px-4 py-8 fade-in">
            <h1 className="text-3xl font-bold mb-8 text-center">加入我們</h1>

            {/* 切換按鈕 */}
            <div className="flex justify-center space-x-4 mb-12">
                <button
                    onClick={() => setActiveTab('member')}
                    className={`px-6 py-3 rounded-lg text-lg font-semibold transition duration-300 ${
                        activeTab === 'member'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                    社員招募
                </button>
                <button
                    onClick={() => setActiveTab('officer')}
                    className={`px-6 py-3 rounded-lg text-lg font-semibold transition duration-300 ${
                        activeTab === 'officer'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                    幹部招募
                </button>
            </div>

            {/* 內容區塊 - 改為上下排列 */}
            <div className="max-w-4xl mx-auto space-y-12">
                {/* 上方：社團介紹 */}
                <div className="space-y-8">
                    {activeTab === 'member' ? (
                        <>
                            <section className="bg-white rounded-lg shadow-md p-6">
                                <h2 className="text-2xl font-semibold mb-4">為什麼要加入我們？</h2>
                                <ul className="space-y-4 text-gray-700">
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        深入了解鐵道與交通領域的專業知識
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        參與豐富的實務活動與校外參訪
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        結識志同道合的朋友，擴展人脈
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        培養專業能力，為未來職涯發展加分
                                    </li>
                                </ul>
                            </section>
                        </>
                    ) : (
                        <>
                            <section className="bg-white rounded-lg shadow-md p-6">
                                <h2 className="text-2xl font-semibold mb-4">幹部職責</h2>
                                <ul className="space-y-4 text-gray-700">
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        規劃與執行社團活動
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        管理社團行政事務
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        帶領社員參與各項活動
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-blue-600 mr-2">•</span>
                                        與校內外單位建立合作關係
                                    </li>
                                </ul>
                            </section>

                            {/* 注意事項 */}
                            <div className="bg-blue-50 rounded-lg p-6">
                                <h2 className="text-2xl font-semibold mb-4">注意事項</h2>
                                <ul className="list-disc list-inside space-y-2 text-gray-700">
                                    <li>申請表單送出後，我們會盡快與您聯繫。</li>
                                    <li>社團活動時間通常安排在課餘時間，請確保您能配合參與。</li>
                                    <li>加入社團後，請遵守社團規章制度。</li>
                                    <li>如有任何問題，歡迎聯繫社團幹部。</li>
                                </ul>
                            </div>
                        </>
                    )}
                </div>

                {/* 下方：Google 表單 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-2xl font-semibold mb-6 text-center">申請表單</h2>
                    {activeTab === 'member' ? (
                        <iframe 
                            src="https://docs.google.com/forms/d/e/1FAIpQLSf3ep2MYfl07SmUZIjYp5rSbJa5d6_B4YJC0NZ3gk_HWzWPng/viewform?embedded=true" 
                            width="100%" 
                            height="2606" 
                            frameBorder="0" 
                            marginHeight="0" 
                            marginWidth="0"
                            className="w-full"
                        >
                            載入中…
                        </iframe>
                    ) : (
                        <iframe 
                            src="https://docs.google.com/forms/d/e/1FAIpQLSfTVCVmFp6tLWSu-QWMDZ-kDplS_Z7mZa3Wrw87jDQ09q48JA/viewform?embedded=true" 
                            width="100%" 
                            height="3034" 
                            frameBorder="0" 
                            marginHeight="0" 
                            marginWidth="0"
                            className="w-full"
                        >
                            載入中…
                        </iframe>
                    )}
                </div>
            </div>
        </div>
    );
} 