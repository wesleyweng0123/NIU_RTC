'use client';

import { useEffect, useState } from 'react';
import { getPageContent } from '@/lib/contentManager';
import Link from 'next/link';

export default function NewsPage() {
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
            <div className="mb-8">
                <Link href="/" className="text-blue-600 hover:text-blue-800">
                    ← 返回首頁
                </Link>
            </div>

            <h1 className="text-3xl font-bold mb-8">最新資訊</h1>

            {loading ? (
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="animate-pulse space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                </div>
            ) : newsSections.length > 0 ? (
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="divide-y divide-gray-200">
                        {newsSections.map(section => (
                            <Link 
                                key={section.id} 
                                href={`/news/${section.id}`}
                                className={`block p-4 hover:bg-gray-50 transition-colors duration-200 ${
                                    section.isPinned ? 'bg-yellow-50' : ''
                                }`}
                            >
                                <div className="flex flex-col">
                                    <div className="flex items-center mb-2">
                                        <div className="text-sm font-semibold text-gray-500 mr-4">
                                            {new Date(section.date || Date.now()).toLocaleDateString('zh-TW')}
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
                                    </div>
                                    <div className="text-gray-600 text-sm line-clamp-2">
                                        {getContentPreview(section.content)}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
                    目前沒有最新資訊
                </div>
            )}
        </div>
    );
} 