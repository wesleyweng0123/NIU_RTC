import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'expenses.json');

// 讀取資料
const readData = () => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading data:', error);
        return { sections: [] };
    }
};

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const semester = searchParams.get('semester');

        if (!semester) {
            return NextResponse.json({ error: 'Semester is required' }, { status: 400 });
        }

        const data = readData();
        const sections = data.sections.filter(section => section.semester === semester);

        // 創建新的 Excel 工作簿
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('經費核銷記錄');

        // 設置列寬
        worksheet.columns = [
            { header: '申請日期', key: 'date', width: 15 },
            { header: '申請人', key: 'applicant', width: 15 },
            { header: '學號', key: 'studentId', width: 15 },
            { header: '系所', key: 'department', width: 20 },
            { header: '收據號碼', key: 'receiptNumber', width: 15 },
            { header: '用途說明', key: 'purpose', width: 30 },
            { header: '總金額', key: 'amount', width: 15 },
            { header: '狀態', key: 'status', width: 10 },
        ];

        // 添加表頭樣式
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        // 添加數據
        sections.forEach(section => {
            worksheet.addRow({
                date: section.date,
                applicant: section.applicant,
                studentId: section.studentId,
                department: section.department,
                receiptNumber: section.receiptNumber,
                purpose: section.purpose,
                amount: section.amount,
                status: section.status === 'approved' ? '已核准' :
                       section.status === 'rejected' ? '已駁回' : '待審核'
            });
        });

        // 設置金額列的格式
        worksheet.getColumn('amount').numFmt = '"$"#,##0';

        // 生成 Excel 文件
        const buffer = await workbook.xlsx.writeBuffer();

        // 設置響應頭
        const headers = new Headers();
        headers.append('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        headers.append('Content-Disposition', `attachment; filename=expenses-${semester}.xlsx`);

        return new NextResponse(buffer, {
            status: 200,
            headers
        });
    } catch (error) {
        console.error('Error exporting expenses:', error);
        return NextResponse.json({ error: 'Failed to export expenses' }, { status: 500 });
    }
} 