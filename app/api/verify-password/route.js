import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { password } = await request.json();
    
    // 檢查環境變數是否存在
    if (!process.env.ADMIN_PASSWORD) {
      console.error('環境變數 ADMIN_PASSWORD 未設置');
      return NextResponse.json(
        { 
          success: false, 
          message: '系統未配置管理密碼',
          details: '請在專案根目錄創建 .env 文件並設置 ADMIN_PASSWORD 環境變數'
        },
        { status: 500 }
      );
    }
    
    if (password === process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { success: false, message: '密碼錯誤' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('密碼驗證錯誤:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '驗證過程發生錯誤',
        details: error.message
      },
      { status: 500 }
    );
  }
} 