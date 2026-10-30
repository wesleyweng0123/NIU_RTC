'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPageContent } from '@/lib/contentManager';
import $ from 'jquery';

// 從 HTML 內容中提取純文本摘要
const getExcerpt = (html, maxLength = 150) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const text = tempDiv.textContent || tempDiv.innerText || '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export default function Home() {
    const [activeTab, setActiveTab] = useState('all');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [newsSections, setNewsSections] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                setLoading(true);
                const content = await getPageContent('news');
                // 按置頂狀態和日期排序
                const sortedSections = (content.sections || []).sort((a, b) => {
                    if (a.isPinned && !b.isPinned) return -1;
                    if (!a.isPinned && b.isPinned) return 1;
                    if (a.isPinned && b.isPinned) {
                        return new Date(b.pinnedAt) - new Date(a.pinnedAt);
                    }
                    return new Date(b.date) - new Date(a.date);
                });
                setNewsSections(sortedSections);
            } catch (error) {
                console.error('Error fetching news:', error);
                setNewsSections([]);
            } finally {
                setLoading(false);
            }
        };

        fetchNews();

        // 使用 jQuery 優化頁面動畫和內容顯示
        $(document).ready(function() {
            // 淡入效果
            $('.fade-in').hide().fadeIn(1000);

            // 滾動動畫
            $(window).scroll(function() {
                $('.scroll-animate').each(function() {
                    const elementTop = $(this).offset().top;
                    const elementVisible = 150;
                    const windowHeight = $(window).height();
                    const windowTop = $(window).scrollTop();

                    if (elementTop < windowTop + windowHeight - elementVisible) {
                        $(this).addClass('animate');
                    }
                });
            });

            // 新聞卡片內容優化
            $('.news-card').each(function() {
                const $card = $(this);
                const $content = $card.find('.news-content');
                
                // 初始顯示固定字數
                const fullText = $content.text();
                const shortText = fullText.substring(0, 100) + '...';
                $content.text(shortText);
            });
        });

        return () => {
            // 清理事件監聽器
            $(window).off('scroll');
        };
    }, []);

    // 獲取內容預覽
    const getContentPreview = (content) => {
        try {
            if (!content) return '';
            const parsed = JSON.parse(content);
            if (!parsed || !parsed.blocks || !Array.isArray(parsed.blocks)) {
                return '';
            }

            let preview = '';
            let hasImage = false;

            // 檢查每個區塊
            parsed.blocks.forEach(block => {
                // 檢查實體
                if (block.entityRanges && block.entityRanges.length > 0) {
                    block.entityRanges.forEach(range => {
                        const entity = parsed.entityMap[range.key];
                        if (entity && entity.type === 'IMAGE') {
                            hasImage = true;
                        }
                    });
                }

                // 添加文字
                if (block.text) {
                    preview += block.text + ' ';
                }
            });

            // 如果內容太長，截斷並添加省略號
            if (preview.length > 100) {
                preview = preview.substring(0, 100) + '...';
            }

            // 如果有圖片，添加圖片圖標
            if (hasImage) {
                preview += ' 🖼️';
            }

            return preview.trim();
        } catch (error) {
            console.error('Error getting content preview:', error);
            return '';
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Hero Section */}
            <div className="flex flex-col items-center mb-12 fade-in">
                <img src="/logo.png" alt="社徽" className="h-32 w-32 mb-4" />
                <h1 className="text-4xl font-bold mb-4 text-center">國立宜蘭大學鐵道暨交通研究社</h1>
                <p className="text-xl text-gray-700 text-center max-w-2xl mb-6 leading-relaxed">
                    讓大家更認識各式交通工具與道路規劃所使用的技術，尤其是鐵道相關的知識、歷史和發展趨勢。透過討論、講座、工作坊和實作活動，讓社員更深入了解交通領域，培養對這方面的興趣和專業能力，保存及傳承鐵道及交通的歷史與文化。
                </p>
                <Link href="/join" className="text-xl bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition duration-300 font-semibold">
                    立即加入我們
                </Link>
            </div>

            {/* 最新資訊區塊 */}
            {loading ? (
                <div className="mb-12 fade-in">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-3xl font-bold">最新資訊</h2>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="animate-pulse space-y-4">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                        </div>
                    </div>
                </div>
            ) : newsSections.length > 0 ? (
                <div className="mb-12 fade-in">
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center">
                            <h2 className="text-3xl font-bold">最新資訊</h2>
                            <Link href="/news" className="text-xl text-blue-600 hover:text-blue-800 font-semibold ml-4">
                                查看全部 →
                            </Link>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md overflow-hidden">
                        <div className="divide-y divide-gray-200">
                            {newsSections.slice(0, 10).map(section => (
                                <Link 
                                    key={section.id} 
                                    href={`/news/${section.id}`}
                                    className={`block p-3 hover:bg-gray-50 transition-colors duration-200 ${
                                        section.isPinned ? 'bg-yellow-50' : ''
                                    }`}
                                >
                                    <div className="flex items-center">
                                        <div className="text-lg font-semibold text-gray-500 mr-4">
                                            {new Date(section.date || Date.now()).toLocaleDateString('zh-TW')}
                                        </div>
                                        <h3 className="text-xl font-semibold text-gray-900">{section.title}</h3>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="mb-12 fade-in">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-3xl font-bold">最新資訊</h2>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500 text-lg">
                        目前沒有最新資訊
                    </div>
                </div>
            )}

            {/* Quick Links Section */}
            <div className="grid md:grid-cols-4 gap-8 mb-12">
                <Link href="/about" className="quick-link-card bg-white rounded-lg shadow-md p-6 flex flex-col items-center hover:bg-blue-50 transition">
                    <span className="text-2xl font-bold mb-2">關於社團</span>
                    <span className="text-lg text-gray-600 text-center leading-relaxed">了解社團宗旨、目標與聯絡方式</span>
                </Link>
                <Link href="/activities" className="quick-link-card bg-white rounded-lg shadow-md p-6 flex flex-col items-center hover:bg-blue-50 transition">
                    <span className="text-2xl font-bold mb-2">活動資訊</span>
                    <span className="text-lg text-gray-600 text-center leading-relaxed">查看近期與過往活動，參與精彩活動</span>
                </Link>
                <Link href="/knowledge" className="quick-link-card bg-white rounded-lg shadow-md p-6 flex flex-col items-center hover:bg-blue-50 transition">
                    <span className="text-2xl font-bold mb-2">交通知識</span>
                    <span className="text-lg text-gray-600 text-center leading-relaxed">學習鐵道、交通規劃與安全相關知識</span>
                </Link>
                <Link href="/gallery" className="quick-link-card bg-white rounded-lg shadow-md p-6 flex flex-col items-center hover:bg-blue-50 transition">
                    <span className="text-2xl font-bold mb-2">活動相簿</span>
                    <span className="text-lg text-gray-600 text-center leading-relaxed">瀏覽社團活動精彩照片</span>
                </Link>
            </div>

            {/* Call to Action */}
            <div className="bg-blue-100 rounded-lg p-8 text-center scroll-animate">
                <h2 className="text-3xl font-bold mb-4">歡迎所有對鐵道與交通有興趣的同學加入！</h2>
                <p className="text-xl text-gray-700 mb-4 leading-relaxed">
                    無論你是鐵道迷、交通規劃愛好者，還是想認識新朋友、參與多元活動，這裡都是你的最佳選擇。
                </p>
                <Link href="/join" className="text-xl bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition duration-300 font-semibold">
                    填寫報名表單
                </Link>
            </div>
        </div>
    );
}
