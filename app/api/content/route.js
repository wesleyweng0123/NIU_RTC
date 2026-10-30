import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');

// 確保數據目錄存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 如果內容文件不存在，創建一個空的內容文件
if (!fs.existsSync(CONTENT_FILE)) {
  fs.writeFileSync(CONTENT_FILE, JSON.stringify({
    home: {
      sections: [
        { id: 1, title: '歡迎區塊', content: '歡迎來到我們的網站' },
        { id: 2, title: '關於我們', content: '我們是一個專業的團隊' }
      ]
    },
    activities: {
      sections: [
        { id: 1, title: '最新活動', content: '2024年春季活動開始報名' }
      ]
    },
    news: {
      sections: [
        { id: 1, title: '最新消息', content: '歡迎來到鐵道暨交通研究社' }
      ]
    }
  }, null, 2));
}

// 讀取內容
const readContent = () => {
  try {
    const data = fs.readFileSync(CONTENT_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading content:', error);
    return {};
  }
};

// 寫入內容
const writeContent = (content) => {
  try {
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(content, null, 2));
  } catch (error) {
    console.error('Error writing content:', error);
    throw error;
  }
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const pageId = searchParams.get('pageId');
  
  const content = readContent();
  const pageContent = pageId ? content[pageId] || { sections: [] } : content;
  
  return NextResponse.json(pageContent);
}

export async function POST(request) {
  const { pageId, sectionId, action, data } = await request.json();
  const content = readContent();

  if (!content[pageId]) {
    content[pageId] = { sections: [] };
  }

  switch (action) {
    case 'updatePage':
      content[pageId] = data;
      break;
      
    case 'update':
      const sectionIndex = content[pageId].sections.findIndex(s => s.id === sectionId);
      if (sectionIndex !== -1) {
        content[pageId].sections[sectionIndex] = {
          ...content[pageId].sections[sectionIndex],
          ...data
        };
      }
      break;
    
    case 'add':
      content[pageId].sections.push(data);
      break;
    
    case 'delete':
      content[pageId].sections = content[pageId].sections.filter(s => s.id !== sectionId);
      break;
  }

  writeContent(content);
  return NextResponse.json({ success: true });
} 