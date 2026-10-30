'use client';

import { useEffect, useState } from 'react';
import { getPageContent } from '@/lib/contentManager';
import { convertFromRaw } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';

export default function ActivitiesPage() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        const content = await getPageContent('activities');
        // 按置頂狀態和日期排序
        const sortedSections = (content.sections || []).sort((a, b) => {
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;
          if (a.isPinned && b.isPinned) {
            return new Date(b.pinnedAt) - new Date(a.pinnedAt);
          }
          return new Date(b.date) - new Date(a.date);
        });
        setSections(sortedSections);
      } catch (error) {
        console.error('Error fetching activities:', error);
        setSections([]);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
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

  // 格式化日期
  const formatDate = (dateString) => {
    try {
      if (!dateString) return '';
      
      // 檢查日期字符串是否為有效格式
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        console.warn('Invalid date string:', dateString);
        return '';
      }

      return date.toLocaleDateString('zh-TW', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  // 解析內容
  const parseContent = (content) => {
    try {
      if (!content) return '';
      
      // 檢查內容是否已經是對象
      let parsedContent;
      if (typeof content === 'string') {
        try {
          parsedContent = JSON.parse(content);
        } catch (parseError) {
          console.warn('Failed to parse content as JSON:', parseError);
          // 如果解析失敗，直接返回原始內容
          return content;
        }
      } else {
        parsedContent = content;
      }
      
      // 檢查內容格式是否正確
      if (!parsedContent || !parsedContent.blocks || !Array.isArray(parsedContent.blocks)) {
        console.warn('Invalid content format:', parsedContent);
        // 如果格式不正確，返回空字符串
        return '';
      }

      const contentState = convertFromRaw(parsedContent);
      return stateToHTML(contentState);
    } catch (error) {
      console.error('Error parsing content:', error);
      // 發生錯誤時返回空字符串
      return '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-8 text-center">活動資訊</h1>
          <div className="text-center">載入中...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-6">
        <h1 className="text-4xl font-bold mb-6 text-center">活動資訊</h1>
        
        <div className="space-y-4">
          {sections.length > 0 ? (
            sections.map(section => (
              <div key={section.id} className={`bg-white rounded-lg shadow-sm p-3 ${
                section.isPinned ? 'border border-yellow-400' : ''
              }`}>
                <div className="flex flex-col space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      {section.isPinned && (
                        <span className="mr-1 text-yellow-500" title="置頂">
                          📌
                        </span>
                      )}
                      <h2 className="text-xl font-semibold">{section.title}</h2>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(section.date)}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">活動時間：</span>
                      {section.eventTime || '未指定'}
                    </div>
                    <div>
                      <span className="font-medium">活動地點：</span>
                      {section.location || '未指定'}
                    </div>
                    <div>
                      <span className="font-medium">最大參與人數：</span>
                      {section.maxParticipants || '無限制'}
                    </div>
                    <div>
                      <span className="font-medium">報名截止日期：</span>
                      {section.registrationDeadline ? formatDate(section.registrationDeadline) : '無截止日期'}
                    </div>
                  </div>

                  <div className="mt-2 prose max-w-none" 
                       dangerouslySetInnerHTML={{ 
                           __html: parseContent(section.content).replace(
                               /<img/g, 
                               '<img class="max-w-md mx-auto"'
                           )
                       }} />
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500">
              目前沒有活動資訊
            </div>
          )}
        </div>
      </main>
    </div>
  );
} 