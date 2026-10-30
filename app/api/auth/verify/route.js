import { NextResponse } from 'next/server';

// 在實際應用中，應該使用環境變數來存儲密碼
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ;

export async function POST(request) {
    try {
        const { password } = await request.json();

        if (password === ADMIN_PASSWORD) {
            return NextResponse.json({ success: true });
        }

        return NextResponse.json(
            { error: '密碼錯誤' },
            { status: 401 }
        );
    } catch (error) {
        return NextResponse.json(
            { error: '驗證過程發生錯誤' },
            { status: 500 }
        );
    }
} 