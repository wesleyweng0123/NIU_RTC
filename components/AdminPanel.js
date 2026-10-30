'use client';

import { useState, useEffect, useRef } from 'react';
import { getPageContent, updateSection, addSection, deleteSection } from '@/lib/contentManager';
import { EditorState, RichUtils, Modifier } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';
import { stateFromHTML } from 'draft-js-import-html';
import createImagePlugin from 'draft-js-image-plugin';
import createAlignmentPlugin from 'draft-js-alignment-plugin';
import EditorPlugins from 'draft-js-plugins-editor';
import 'draft-js/dist/Draft.css';
import 'draft-js-image-plugin/lib/plugin.css';
import 'draft-js-alignment-plugin/lib/plugin.css';

// 初始化插件
const imagePlugin = createImagePlugin();
const alignmentPlugin = createAlignmentPlugin();
const plugins = [imagePlugin, alignmentPlugin];

// 顏色選項
const COLORS = {
  red: '#F44336',
  green: '#4CAF50',
  blue: '#2196F3',
  yellow: '#FFEB3B',
  black: '#000000',
};

export default function AdminPanel() {
  const [sections, setSections] = useState([]);
  const [newsSections, setNewsSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSection, setEditingSection] = useState(null);
  const [editorStates, setEditorStates] = useState({});
  const [showColorPicker, setShowColorPicker] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      setLoading(true);
      const [homeContent, newsContent] = await Promise.all([
        getPageContent('home'),
        getPageContent('news')
      ]);
      setSections(homeContent.sections || []);
      setNewsSections(newsContent.sections || []);
      
      // Initialize editor states
      const states = {};
      [...(homeContent.sections || []), ...(newsContent.sections || [])].forEach(section => {
        states[section.id] = EditorState.createWithContent(
          stateFromHTML(section.content)
        );
      });
      setEditorStates(states);
    } catch (error) {
      console.error('Error fetching sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditorChange = (sectionId, editorState) => {
    setEditorStates(prev => ({
      ...prev,
      [sectionId]: editorState
    }));
  };

  const toggleBlockType = (sectionId, blockType) => {
    const newState = RichUtils.toggleBlockType(
      editorStates[sectionId],
      blockType
    );
    handleEditorChange(sectionId, newState);
  };

  const toggleInlineStyle = (sectionId, inlineStyle) => {
    const newState = RichUtils.toggleInlineStyle(
      editorStates[sectionId],
      inlineStyle
    );
    handleEditorChange(sectionId, newState);
  };

  const handleAlignment = (sectionId, alignment) => {
    const newState = alignmentPlugin.alignmentPlugin.onChange(
      editorStates[sectionId],
      alignment
    );
    handleEditorChange(sectionId, newState);
  };

  const handleColorChange = (sectionId, color) => {
    const editorState = editorStates[sectionId];
    const selection = editorState.getSelection();
    const contentState = editorState.getCurrentContent();
    
    const newContentState = Object.keys(COLORS).reduce((content, colorName) => {
      return Modifier.removeInlineStyle(content, selection, `COLOR_${colorName}`);
    }, contentState);

    const newState = EditorState.push(
      editorState,
      Modifier.applyInlineStyle(newContentState, selection, `COLOR_${color}`),
      'change-inline-style'
    );

    handleEditorChange(sectionId, newState);
    setShowColorPicker(false);
  };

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
      const newState = imagePlugin.addImage(
        editorStates[sectionId],
        src,
        { 
          height: 'auto',
          width: '100%',
          maxWidth: '800px',
          maxHeight: '600px',
          objectFit: 'contain'
        }
      );
      handleEditorChange(sectionId, newState);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (sectionId, pageId) => {
    try {
      const section = [...sections, ...newsSections].find(s => s.id === sectionId);
      if (section) {
        await updateSection(pageId, sectionId, section);
        setEditingSection(null);
        await fetchSections();
      }
    } catch (error) {
      console.error('Error saving section:', error);
    }
  };

  const handleAddSection = async (pageId) => {
    try {
      const newSection = {
        id: Date.now().toString(),
        title: '新區塊',
        content: ''
      };
      await addSection(pageId, newSection);
      setEditorStates(prev => ({
        ...prev,
        [newSection.id]: EditorState.createEmpty()
      }));
      await fetchSections();
    } catch (error) {
      console.error('Error adding section:', error);
    }
  };

  const handleDeleteSection = async (sectionId, pageId) => {
    try {
      await deleteSection(pageId, sectionId);
      await fetchSections();
    } catch (error) {
      console.error('Error deleting section:', error);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-center">載入中...</p>
        </div>
      </div>
    </div>;
  }

  const renderSection = (section, pageId) => (
    <div key={section.id} className="border rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <input
          type="text"
          value={section.title}
          onChange={(e) => {
            const updatedSections = pageId === 'home' ? sections : newsSections;
            const setUpdatedSections = pageId === 'home' ? setSections : setNewsSections;
            setUpdatedSections(updatedSections.map(s =>
              s.id === section.id ? { ...s, title: e.target.value } : s
            ));
          }}
          className="text-xl font-semibold border-b border-gray-300 focus:border-blue-500 focus:outline-none"
        />
        <div className="space-x-2">
          {editingSection === section.id ? (
            <button
              onClick={() => handleSave(section.id, pageId)}
              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
            >
              儲存
            </button>
          ) : (
            <button
              onClick={() => setEditingSection(section.id)}
              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              編輯
            </button>
          )}
          <button
            onClick={() => handleDeleteSection(section.id, pageId)}
            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
          >
            刪除
          </button>
        </div>
      </div>

      {editingSection === section.id ? (
        <div className="space-y-4">
          <div className="border rounded-lg p-4 bg-white">
            <div className="mb-4 flex flex-wrap gap-2">
              <div className="flex space-x-2">
                <button
                  onClick={() => toggleBlockType(section.id, 'header-one')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  H1
                </button>
                <button
                  onClick={() => toggleBlockType(section.id, 'header-two')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  H2
                </button>
                <button
                  onClick={() => toggleBlockType(section.id, 'unordered-list-item')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  列表
                </button>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => toggleInlineStyle(section.id, 'BOLD')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  粗體
                </button>
                <button
                  onClick={() => toggleInlineStyle(section.id, 'ITALIC')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  斜體
                </button>
                <button
                  onClick={() => toggleInlineStyle(section.id, 'UNDERLINE')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  底線
                </button>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleAlignment(section.id, 'left')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  靠左
                </button>
                <button
                  onClick={() => handleAlignment(section.id, 'center')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  置中
                </button>
                <button
                  onClick={() => handleAlignment(section.id, 'right')}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  靠右
                </button>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  顏色
                </button>
                {showColorPicker && (
                  <div className="absolute mt-8 bg-white border rounded-lg shadow-lg p-2">
                    {Object.entries(COLORS).map(([name, color]) => (
                      <button
                        key={name}
                        onClick={() => handleColorChange(section.id, name)}
                        className="w-6 h-6 m-1 rounded-full border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex space-x-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      handleImageUpload(section.id, file);
                    }
                  }}
                  className="hidden"
                  accept="image/*"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                >
                  插入圖片
                </button>
              </div>
            </div>
            <div className="editor-container">
              <EditorPlugins
                editorState={editorStates[section.id]}
                onChange={(state) => handleEditorChange(section.id, state)}
                plugins={plugins}
                placeholder="輸入內容..."
              />
            </div>
          </div>
        </div>
      ) : (
        <div
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: section.content }}
        />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          {/* 最新資訊區塊 */}
          <div className="mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">最新資訊管理</h2>
              <button
                onClick={() => handleAddSection('news')}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                新增資訊
              </button>
            </div>
            <div className="space-y-6">
              {newsSections.map(section => renderSection(section, 'news'))}
            </div>
          </div>

          {/* 活動資訊區塊 */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">活動資訊管理</h2>
              <button
                onClick={() => handleAddSection('home')}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                新增活動
              </button>
            </div>
            <div className="space-y-6">
              {sections.map(section => renderSection(section, 'home'))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 