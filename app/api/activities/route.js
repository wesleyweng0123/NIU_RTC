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
        activities: {
            sections: []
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
        return { activities: { sections: [] } };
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

// GET /api/activities
export async function GET() {
    try {
        const content = readContent();
        return NextResponse.json(content.activities.sections || []);
    } catch (error) {
        console.error('Error fetching activities:', error);
        return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 });
    }
}

// POST /api/activities
export async function POST(request) {
    try {
        const data = await request.json();
        const content = readContent();
        
        // 生成新的 ID
        const newId = Date.now().toString();
        const newActivity = {
            ...data,
            id: newId
        };

        // 添加到活動列表
        if (!content.activities) {
            content.activities = { sections: [] };
        }
        content.activities.sections.push(newActivity);

        // 保存更新
        writeContent(content);

        return NextResponse.json({ success: true, id: newId });
    } catch (error) {
        console.error('Error creating activity:', error);
        return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 });
    }
}

// PUT /api/activities/[id]
export async function PUT(request, { params }) {
    try {
        const id = params.id;
        const data = await request.json();
        const content = readContent();

        // 找到並更新活動
        const index = content.activities.sections.findIndex(section => section.id === id);
        if (index === -1) {
            return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
        }

        content.activities.sections[index] = {
            ...content.activities.sections[index],
            ...data
        };

        // 保存更新
        writeContent(content);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating activity:', error);
        return NextResponse.json({ error: 'Failed to update activity' }, { status: 500 });
    }
}

// DELETE /api/activities/[id]
export async function DELETE(request, { params }) {
    try {
        const id = params.id;
        const content = readContent();

        // 找到並刪除活動
        const index = content.activities.sections.findIndex(section => section.id === id);
        if (index === -1) {
            return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
        }

        content.activities.sections.splice(index, 1);

        // 保存更新
        writeContent(content);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting activity:', error);
        return NextResponse.json({ error: 'Failed to delete activity' }, { status: 500 });
    }
} 