import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'expenses.json');

// 確保資料文件存在
const ensureDataFile = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            const initialData = { sections: [] };
            fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
        }
    } catch (error) {
        console.error('Error ensuring data file:', error);
        throw error;
    }
};

// 讀取資料
const readData = () => {
    try {
        ensureDataFile();
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading data:', error);
        return { sections: [] };
    }
};

// 寫入資料
const writeData = (data) => {
    try {
        ensureDataFile();
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing data:', error);
        throw error;
    }
};

export async function GET() {
    try {
        const data = readData();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Error reading expenses:', error);
        return NextResponse.json({ sections: [] });
    }
}

export async function POST(request) {
    try {
        const data = await request.json();
        writeData(data);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating expenses:', error);
        return NextResponse.json({ error: 'Failed to update expenses' }, { status: 500 });
    }
} 