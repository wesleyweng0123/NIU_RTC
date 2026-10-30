'use client';

import { useState, useEffect } from 'react';
import { getPageContent, updatePageContent } from '@/lib/contentManager';
import { Editor, EditorState, RichUtils, convertToRaw, convertFromRaw, ContentState, AtomicBlockUtils } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';
import createImagePlugin from 'draft-js-image-plugin';
import createAlignmentPlugin from 'draft-js-alignment-plugin';
import EditorPlugins from 'draft-js-plugins-editor';
import 'draft-js/dist/Draft.css';
import 'draft-js-image-plugin/lib/plugin.css';
import 'draft-js-alignment-plugin/lib/plugin.css';
import $ from 'jquery';

// 圖片實體查找函數
const findImageEntities = (contentBlock, callback, contentState) => {
    contentBlock.findEntityRanges(
        (character) => {
            const entityKey = character.getEntity();
            if (entityKey !== null) {
                const entity = contentState.getEntity(entityKey);
                return entity.getType() === 'IMAGE';
            }
            return false;
        },
        callback
    );
};

// 圖片組件
const Image = (props) => {
    const { src, alt, height, width, maxWidth, maxHeight, objectFit, className, style, ...rest } = props;
    return (
        <div className="relative inline-block max-w-full my-2">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-2 bg-gray-50">
                <div className="relative">
                    <img
                        src={src}
                        alt={alt || '圖片'}
                        className={`w-full h-auto rounded-lg ${className || ''}`}
                        style={{
                            maxHeight: maxHeight || '400px',
                            objectFit: objectFit || 'contain',
                            display: 'block',
                            margin: '0 auto',
                            ...style
                        }}
                        onError={(e) => {
                            console.error('Image failed to load:', src);
                            e.target.style.display = 'none';
                        }}
                        {...rest}
                    />
                    <div className="absolute top-2 right-2 bg-white bg-opacity-75 rounded-full p-1 shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-600" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
                <div className="mt-2 text-center text-sm text-gray-500 truncate">
                    {alt || '圖片'}
                </div>
            </div>
        </div>
    );
};

// 初始化插件
const imagePlugin = createImagePlugin({
    decorators: [{
        strategy: findImageEntities,
        component: Image,
    }],
    imageComponent: Image,
    theme: {
        image: 'image-upload'
    }
});
const alignmentPlugin = createAlignmentPlugin();
const plugins = [imagePlugin, alignmentPlugin];

// 編輯器按鈕樣式
const editorButtonClass = "px-3 py-1 bg-gray-200 rounded hover:bg-gray-300";

// 標題圖標組件
const HeaderIcon = ({ level }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        {level === 1 ? (
            <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
        ) : (
            <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" />
        )}
    </svg>
);

// 粗體圖標組件
const BoldIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.5 9.5c0 .83-.67 1.5-1.5 1.5h-2v-3h2c.83 0 1.5.67 1.5 1.5zM15 9.5c0-1.66-1.34-3-3-3h-2c-1.66 0-3 1.34-3 3v3c0 1.66 1.34 3 3 3h2c1.66 0 3-1.34 3-3v-3z" />
    </svg>
);

// 斜體圖標組件
const ItalicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 4v12M6 4h8M6 16h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

// 圖片圖標組件
const ImageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
    </svg>
);

const ActivityManager = () => {
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editorStates, setEditorStates] = useState({});
    const [currentEditorId, setCurrentEditorId] = useState(Date.now().toString());
    const [formData, setFormData] = useState({
        title: '',
        date: new Date().toISOString().split('T')[0],
        eventTime: '',
        location: '',
        maxParticipants: '',
        registrationDeadline: ''
    });

    // 創建空的編輯器狀態
    const createEmptyEditorState = () => {
        const contentState = ContentState.createFromText('');
        return EditorState.createWithContent(contentState);
    };

    // 從內容創建編輯器狀態
    const createEditorStateFromContent = (content) => {
        try {
            if (!content) return createEmptyEditorState();
            
            // 檢查內容是否已經是對象
            let parsed;
            if (typeof content === 'string') {
                try {
                    parsed = JSON.parse(content);
                } catch (parseError) {
                    console.warn('Failed to parse content as JSON:', parseError);
                    return createEmptyEditorState();
                }
            } else {
                parsed = content;
            }

            if (!parsed || !parsed.blocks || !Array.isArray(parsed.blocks)) {
                console.warn('Invalid content format:', parsed);
                return createEmptyEditorState();
            }

            return EditorState.createWithContent(convertFromRaw(parsed));
        } catch (error) {
            console.error('Error creating editor state:', error);
            return createEmptyEditorState();
        }
    };

    // 排序函數：先按置頂狀態排序，再按日期排序
    const sortSections = (sections) => {
        return [...sections].sort((a, b) => {
            // 先比較置頂狀態
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            if (a.isPinned && b.isPinned) {
                // 如果都是置頂，按置頂時間排序
                return new Date(b.pinnedAt) - new Date(a.pinnedAt);
            }
            // 如果都不是置頂，按日期排序
            return new Date(b.date) - new Date(a.date);
        });
    };

    useEffect(() => {
        const fetchContent = async () => {
            try {
                setLoading(true);
                const content = await getPageContent('activities');
                const sortedSections = sortSections(content.sections || []);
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

    // 處理編輯器變更
    const handleEditorChange = (sectionId, newState) => {
        setEditorStates(prev => ({
            ...prev,
            [sectionId]: newState
        }));
    };

    // 處理區塊類型切換
    const handleBlockTypeToggle = (sectionId, blockType) => {
        const currentState = editorStates[sectionId];
        if (!currentState) return;

        const newState = RichUtils.toggleBlockType(currentState, blockType);
        if (newState) {
            handleEditorChange(sectionId, newState);
        }
    };

    // 切換行內樣式
    const handleInlineStyleToggle = (sectionId, inlineStyle) => {
        const currentState = editorStates[sectionId];
        if (!currentState) return;

        const newState = RichUtils.toggleInlineStyle(currentState, inlineStyle);
        if (newState) {
            handleEditorChange(sectionId, newState);
        }
    };

    // 處理對齊方式
    const handleAlignmentChange = (sectionId, alignment) => {
        const currentState = editorStates[sectionId];
        if (!currentState) return;

        const newState = RichUtils.toggleBlockType(currentState, `align-${alignment}`);
        if (newState) {
            handleEditorChange(sectionId, newState);
        }
    };

    // 處理圖片上傳
    const handleImageUpload = (sectionId, file) => {
        // 檢查文件大小（限制為 20MB）
        const maxSize = 20 * 1024 * 1024; // 20MB in bytes
        if (file.size > maxSize) {
            alert('圖片大小不能超過 20MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const src = e.target.result;
            
            // 確保編輯器狀態存在且有效
            let currentState = editorStates[sectionId];
            if (!currentState || !currentState.getCurrentContent) {
                currentState = createEmptyEditorState();
                setEditorStates(prev => ({
                    ...prev,
                    [sectionId]: currentState
                }));
            }
            
            try {
                // 使用 imagePlugin 添加圖片
                const newState = imagePlugin.addImage(
                    currentState,
                    src,
                    {
                        height: 'auto',
                        width: '100%',
                        maxWidth: '100%',
                        maxHeight: '400px',
                        objectFit: 'contain',
                        alt: file.name,
                        className: 'image-preview',
                        style: {
                            display: 'block',
                            margin: '0 auto'
                        }
                    }
                );

                // 更新狀態
                setEditorStates(prev => ({
                    ...prev,
                    [sectionId]: newState
                }));

                // 觸發編輯器變更
                handleEditorChange(sectionId, newState);
            } catch (error) {
                console.error('Error processing image upload:', error);
                alert('圖片上傳失敗，請重試');
            }
        };
        reader.onerror = () => {
            console.error('Error reading file');
            alert('讀取圖片失敗，請重試');
        };
        reader.readAsDataURL(file);
    };

    // 處理置頂/取消置頂
    const handlePinToggle = async (section) => {
        try {
            const updatedSections = sections.map(s => {
                if (s.id === section.id) {
                    return {
                        ...s,
                        isPinned: !s.isPinned,
                        pinnedAt: !s.isPinned ? new Date().toISOString() : null
                    };
                }
                return s;
            });

            const sortedSections = sortSections(updatedSections);
            await updatePageContent('activities', { sections: sortedSections });
            setSections(sortedSections);
        } catch (error) {
            console.error('Error toggling pin status:', error);
            alert('操作失敗，請重試');
        }
    };

    // 處理表單提交
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            const editorState = editorStates[currentEditorId];
            const contentState = editorState.getCurrentContent();
            const rawContent = JSON.stringify(convertToRaw(contentState));

            const newSection = {
                id: editingId || Date.now().toString(),
                title: formData.title,
                date: formData.date,
                eventTime: formData.eventTime,
                location: formData.location,
                maxParticipants: formData.maxParticipants,
                registrationDeadline: formData.registrationDeadline,
                content: rawContent,
                isPinned: false,
                pinnedAt: null
            };

            let updatedSections;
            if (editingId) {
                updatedSections = sections.map(s => 
                    s.id === editingId ? { ...s, ...newSection } : s
                );
            } else {
                updatedSections = [...sections, newSection];
            }

            const sortedSections = sortSections(updatedSections);
            await updatePageContent('activities', { sections: sortedSections });
            setSections(sortedSections);
            handleFormReset();
        } catch (error) {
            console.error('Error saving activity:', error);
            alert('儲存失敗，請重試');
        }
    };

    // 處理表單重置
    const handleFormReset = () => {
        setFormData({
            title: '',
            date: new Date().toISOString().split('T')[0],
            eventTime: '',
            location: '',
            maxParticipants: '',
            registrationDeadline: ''
        });
        setEditingId(null);
        setCurrentEditorId(Date.now().toString());
        setEditorStates(prev => ({
            ...prev,
            [currentEditorId]: createEmptyEditorState()
        }));
    };

    // 處理編輯
    const handleEdit = (section) => {
        setFormData({
            title: section.title,
            date: section.date,
            eventTime: section.eventTime || '',
            location: section.location || '',
            maxParticipants: section.maxParticipants || '',
            registrationDeadline: section.registrationDeadline || ''
        });
        setEditingId(section.id);
        setCurrentEditorId(section.id);
        setEditorStates(prev => ({
            ...prev,
            [section.id]: createEditorStateFromContent(section.content)
        }));
        // 滾動到頁面頂端
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 處理刪除
    const handleDelete = async (id) => {
        if (!confirm('確定要刪除這個活動嗎？')) return;

        try {
            const updatedSections = sections.filter(s => s.id !== id);
            await updatePageContent('activities', { sections: updatedSections });
            setSections(updatedSections);
        } catch (error) {
            console.error('Error deleting activity:', error);
            alert('刪除失敗，請重試');
        }
    };

    // 獲取內容預覽
    const getContentPreview = (content) => {
        if (!content) return '';
        
        try {
            // 輸出原始內容以便調試
            console.log('Original content:', content);
            console.log('Content type:', typeof content);

            let parsedContent;
            if (typeof content === 'string') {
                // 檢查字符串是否以 { 開頭
                if (!content.trim().startsWith('{')) {
                    console.warn('Content is not a valid JSON string:', content);
                    return content.substring(0, 30) + (content.length > 30 ? '...' : '');
                }
                try {
                    parsedContent = JSON.parse(content);
                } catch (parseError) {
                    console.error('JSON parse error:', parseError);
                    return content.substring(0, 30) + (content.length > 30 ? '...' : '');
                }
            } else {
                parsedContent = content;
            }
            
            // 檢查內容格式是否正確
            if (!parsedContent || !parsedContent.blocks || !Array.isArray(parsedContent.blocks)) {
                console.warn('Invalid content format:', parsedContent);
                // 如果內容是字符串但不是 JSON，直接返回截斷的內容
                if (typeof content === 'string') {
                    return content.substring(0, 30) + (content.length > 30 ? '...' : '');
                }
                return '';
            }

            const contentState = convertFromRaw(parsedContent);
            const blocks = contentState.getBlocksAsArray();
            let preview = '';
            let hasImage = false;
            
            blocks.forEach(block => {
                // 檢查區塊中的實體
                block.findEntityRanges(
                    (character) => {
                        const entityKey = character.getEntity();
                        if (entityKey !== null) {
                            const entity = contentState.getEntity(entityKey);
                            if (entity.getType() === 'IMAGE') {
                                hasImage = true;
                            }
                        }
                        return false;
                    },
                    () => {}
                );

                // 獲取文字內容
                const text = block.getText();
                if (text) {
                    preview += text + ' ';
                }
            });

            // 如果內容太長，截斷並添加省略號
            if (preview.length > 30) {
                preview = preview.substring(0, 30) + '...';
            }

            // 如果有圖片，添加圖片圖標
            if (hasImage) {
                preview += ' 🖼️';
            }

            return preview.trim();
        } catch (error) {
            console.error('Error in getContentPreview:', error);
            console.error('Content that caused error:', content);
            // 如果發生錯誤，嘗試返回原始內容的截斷版本
            if (typeof content === 'string') {
                return content.substring(0, 30) + (content.length > 30 ? '...' : '');
            }
            return '';
        }
    };

    if (loading) {
        return <div className="text-center py-8">載入中...</div>;
    }

    const currentEditorState = editorStates[currentEditorId] || createEmptyEditorState();

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">活動資訊管理</h2>
            
            {/* 表單 */}
            <form onSubmit={handleFormSubmit} className="mb-8 bg-gray-50 p-6 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            標題
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            日期
                        </label>
                        <input
                            type="date"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            活動時間
                        </label>
                        <input
                            type="text"
                            value={formData.eventTime}
                            onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="例如：14:00-16:00"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            活動地點
                        </label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            最大參與人數
                        </label>
                        <input
                            type="number"
                            value={formData.maxParticipants}
                            onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            min="0"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            報名截止日期
                        </label>
                        <input
                            type="date"
                            value={formData.registrationDeadline}
                            onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        內容
                    </label>
                    <div className="border border-gray-300 rounded-md p-4">
                        <div className="mb-4 flex gap-2">
                            <button
                                type="button"
                                onClick={() => handleBlockTypeToggle(currentEditorId, 'header-one')}
                                className={editorButtonClass}
                                title="標題 1 (大標題)"
                            >
                                <HeaderIcon level={1} />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleBlockTypeToggle(currentEditorId, 'header-two')}
                                className={editorButtonClass}
                                title="標題 2 (小標題)"
                            >
                                <HeaderIcon level={2} />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleInlineStyleToggle(currentEditorId, 'BOLD')}
                                className={editorButtonClass}
                                title="粗體"
                            >
                                <span className="font-bold">B</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleInlineStyleToggle(currentEditorId, 'ITALIC')}
                                className={editorButtonClass}
                                title="斜體"
                            >
                                <ItalicIcon />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleAlignmentChange(currentEditorId, 'left')}
                                className={editorButtonClass}
                                title="靠左對齊"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleAlignmentChange(currentEditorId, 'center')}
                                className={editorButtonClass}
                                title="置中對齊"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm2 4a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm-2 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm2 4a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleAlignmentChange(currentEditorId, 'right')}
                                className={editorButtonClass}
                                title="靠右對齊"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                                </svg>
                            </button>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                        handleImageUpload(currentEditorId, file);
                                    }
                                }}
                                className="hidden"
                                id="image-upload"
                            />
                            <label
                                htmlFor="image-upload"
                                className={`${editorButtonClass} cursor-pointer`}
                                title="插入圖片"
                            >
                                <ImageIcon />
                            </label>
                        </div>
                        <div className="border border-gray-300 rounded-md p-2 bg-white">
                            <EditorPlugins
                                editorState={editorStates[currentEditorId] || createEmptyEditorState()}
                                onChange={(state) => handleEditorChange(currentEditorId, state)}
                                editorKey={currentEditorId}
                                plugins={plugins}
                                customStyleMap={{
                                    'IMAGE': {
                                        display: 'block',
                                        margin: '0 auto'
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={handleFormReset}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                        重置
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        {editingId ? '更新活動' : '新增活動'}
                    </button>
                </div>
            </form>

            {/* 活動列表 */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                標題
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                內容
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                日期
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                操作
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {sections.map((section) => (
                            <tr key={section.id} className={section.isPinned ? 'bg-yellow-50' : ''}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        {section.isPinned && (
                                            <span className="mr-2 text-yellow-500" title="置頂">
                                                📌
                                            </span>
                                        )}
                                        <div className="text-sm font-medium text-gray-900">
                                            {section.title}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-500">
                                        {getContentPreview(section.content)}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(section.date).toLocaleDateString('zh-TW')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button
                                        onClick={() => handleEdit(section)}
                                        className="text-blue-600 hover:text-blue-900 mr-4"
                                    >
                                        編輯
                                    </button>
                                    <button
                                        onClick={() => handleDelete(section.id)}
                                        className="text-red-600 hover:text-red-900 mr-4"
                                    >
                                        刪除
                                    </button>
                                    <button
                                        onClick={() => handlePinToggle(section)}
                                        className={`${
                                            section.isPinned ? 'text-yellow-600 hover:text-yellow-900' : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        {section.isPinned ? '取消置頂' : '置頂'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ActivityManager; 