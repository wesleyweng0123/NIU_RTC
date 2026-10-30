import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');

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

// GET /api/activities/[id]
export async function GET(request, { params }) {
    try {
        const id = params.id;
        const content = readContent();
        const activity = content.activities.sections.find(section => section.id === id);

        if (!activity) {
            return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
        }

        return NextResponse.json(activity);
    } catch (error) {
        console.error('Error fetching activity:', error);
        return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 });
    }
}

// PUT /api/activities/[id]
export async function PUT(request, { params }) {
    try {
        const id = params.id;
        const data = await request.json();
        const content = readContent();

        const index = content.activities.sections.findIndex(section => section.id === id);
        if (index === -1) {
            return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
        }

        content.activities.sections[index] = {
            ...content.activities.sections[index],
            ...data
        };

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

        const index = content.activities.sections.findIndex(section => section.id === id);
        if (index === -1) {
            return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
        }

        content.activities.sections.splice(index, 1);
        writeContent(content);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting activity:', error);
        return NextResponse.json({ error: 'Failed to delete activity' }, { status: 500 });
    }
} 