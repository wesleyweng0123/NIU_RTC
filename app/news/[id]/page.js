'use client';

import { useEffect, useState } from 'react';
import { getPageContent } from '@/lib/contentManager';
import Link from 'next/link';
import { use } from 'react';
import { convertFromRaw } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';

export default function NewsDetail({ params }) {
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const resolvedParams = use(params);

  // 解析 Draft.js 內容
  const parseContent = (content) => {
    try {
      if (!content) return '';
      const parsed = JSON.parse(content);
      const contentState = convertFromRaw(parsed);
      return stateToHTML(contentState);
    } catch (error) {
      console.error('Error parsing content:', error);
      return '';
    }
  };

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const content = await getPageContent('news');
        const newsItem = content.sections?.find(section => section.id === resolvedParams.id);
        setNews(newsItem);
      } catch (error) {
        console.error('Error fetching news:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">載入中...</div>
        </main>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">找不到該資訊</h1>
            <Link href="/" className="text-blue-600 hover:text-blue-800">
              返回首頁
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="text-blue-600 hover:text-blue-800 mb-8 inline-block">
            ← 返回首頁
          </Link>
          
          <article className="bg-white rounded-lg shadow-md p-8">
            <h1 className="text-2xl font-bold mb-6">{news.title}</h1>
            <div 
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: parseContent(news.content) }}
            />
          </article>
        </div>
      </main>
    </div>
  );
} 