'use client';

import { useState, useEffect } from 'react';
import html2pdf from 'html2pdf.js';

const ExpenseManager = () => {
    const [sections, setSections] = useState([]);
    const [archivedSections, setArchivedSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'archived'
    const [currentSemester, setCurrentSemester] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        applicant: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        purpose: '',
        content: '',
        items: [{ description: '', amount: '' }],
        semester: '',
        receiptNumber: '',
        department: '',
        studentId: ''
    });
    const [editorStates, setEditorStates] = useState({});
    const [currentEditorId, setCurrentEditorId] = useState(Date.now().toString());

    // 獲取當前學期
    const getCurrentSemester = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const semester = month >= 8 && month <= 12 ? 1 : 2;
        return `${year}-${semester}`;
    };

    useEffect(() => {
        const semester = getCurrentSemester();
        setCurrentSemester(semester);
        setFormData(prev => ({ ...prev, semester }));
        fetchSections(semester);
    }, []);

    const fetchSections = async (semester) => {
        try {
            setLoading(true);
            const response = await fetch(`/api/expenses?semester=${semester}`);
            if (!response.ok) {
                throw new Error('Failed to fetch expenses');
            }
            const data = await response.json();
            setSections(data.sections.filter(section => !section.archived) || []);
            setArchivedSections(data.sections.filter(section => section.archived) || []);
        } catch (error) {
            console.error('Error fetching sections:', error);
            setSections([]);
            setArchivedSections([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const newSection = {
                id: editingId || Date.now().toString(),
                ...formData,
                status: 'pending',
                archived: false,
                createdAt: new Date().toISOString()
            };

            const updatedSections = editingId
                ? sections.map(section => section.id === editingId ? newSection : section)
                : [...sections, newSection];

            const response = await fetch('/api/expenses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    sections: [...updatedSections, ...archivedSections],
                    semester: currentSemester 
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to update expenses');
            }

            setSections(updatedSections);
            resetForm();
        } catch (error) {
            console.error('Error updating sections:', error);
            alert('更新失敗，請稍後再試');
        }
    };

    const handleArchive = async (id) => {
        try {
            const updatedSections = sections.map(section => 
                section.id === id ? { ...section, archived: true } : section
            );
            const archivedSection = sections.find(section => section.id === id);
            
            const response = await fetch('/api/expenses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    sections: [...updatedSections, ...archivedSections, { ...archivedSection, archived: true }],
                    semester: currentSemester 
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to archive expense');
            }

            setSections(updatedSections.filter(section => section.id !== id));
            setArchivedSections([...archivedSections, { ...archivedSection, archived: true }]);
        } catch (error) {
            console.error('Error archiving section:', error);
            alert('封存失敗，請稍後再試');
        }
    };

    const handleExportExcel = async () => {
        try {
            const response = await fetch(`/api/expenses/export?semester=${currentSemester}`);
            if (!response.ok) {
                throw new Error('Failed to export expenses');
            }
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `expenses-${currentSemester}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error exporting expenses:', error);
            alert('匯出失敗，請稍後再試');
        }
    };

    const handleDeleteAll = async () => {
        if (!confirm('確定要刪除本學期所有經費記錄嗎？此操作無法復原。')) return;

        try {
            const response = await fetch(`/api/expenses?semester=${currentSemester}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete expenses');
            }

            setSections([]);
            setArchivedSections([]);
            alert('已成功刪除本學期所有經費記錄');
        } catch (error) {
            console.error('Error deleting expenses:', error);
            alert('刪除失敗，請稍後再試');
        }
    };

    const handleEdit = (section) => {
        setEditingId(section.id);
        setFormData({
            title: section.title,
            applicant: section.applicant,
            amount: section.amount,
            date: section.date || new Date().toISOString().split('T')[0],
            purpose: section.purpose,
            content: section.content || '',
            items: section.items || [{ description: '', amount: '' }],
            semester: section.semester,
            receiptNumber: section.receiptNumber,
            department: section.department,
            studentId: section.studentId
        });
        // 滾動到頁面頂端
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!confirm('確定要刪除這筆經費核銷申請嗎？')) return;

        try {
            const updatedSections = sections.filter(section => section.id !== id);
            const response = await fetch('/api/expenses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ sections: updatedSections }),
            });

            if (!response.ok) {
                throw new Error('Failed to delete expense');
            }

            setSections(updatedSections);
        } catch (error) {
            console.error('Error deleting section:', error);
            alert('刪除失敗，請稍後再試');
        }
    };

    const handleViewDetails = (section) => {
        setSelectedApplication(section);
    };

    const closeModal = () => {
        setSelectedApplication(null);
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            const updatedSections = sections.map(section => 
                section.id === id ? { ...section, status: newStatus } : section
            );

            const response = await fetch('/api/expenses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ sections: updatedSections }),
            });

            if (!response.ok) {
                throw new Error('Failed to update status');
            }

            setSections(updatedSections);
        } catch (error) {
            console.error('Error updating status:', error);
            alert('更新狀態失敗，請稍後再試');
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            title: '',
            applicant: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            purpose: '',
            content: '',
            items: [{ description: '', amount: '' }],
            semester: '',
            receiptNumber: '',
            department: '',
            studentId: ''
        });
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { description: '', amount: '' }]
        }));
    };

    const removeItem = (index) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const updateItem = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.map((item, i) => 
                i === index ? { ...item, [field]: value } : item
            )
        }));
    };

    const handleImageUpload = (sectionId, file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const src = e.target.result;
            if (!editorStates[sectionId]) {
                setEditorStates(prev => ({
                    ...prev,
                    [sectionId]: createEmptyEditorState()
                }));
                return;
            }
            const currentState = editorStates[sectionId];
            // ... 處理圖片上傳
        };
        reader.readAsDataURL(file);
    };

    const generatePDF = (section) => {
        const element = document.createElement('div');
        element.innerHTML = `
            <div style="padding: 20px; font-family: Arial, sans-serif;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="font-size: 20px; margin-bottom: 10px;">國立宜蘭大學學生社團經費核銷申請單</h1>
                    <h2 style="font-size: 16px; margin-bottom: 20px;">${section.semester}學期</h2>
                </div>

                <div style="margin-bottom: 20px;">
                    <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">基本資料</h3>
                    <div style="display: flex; margin-bottom: 5px;">
                        <div style="width: 30%; font-weight: bold;">申請人：</div>
                        <div style="width: 70%;">${section.applicant}</div>
                    </div>
                    <div style="display: flex; margin-bottom: 5px;">
                        <div style="width: 30%; font-weight: bold;">學號：</div>
                        <div style="width: 70%;">${section.studentId}</div>
                    </div>
                    <div style="display: flex; margin-bottom: 5px;">
                        <div style="width: 30%; font-weight: bold;">系所：</div>
                        <div style="width: 70%;">${section.department}</div>
                    </div>
                    <div style="display: flex; margin-bottom: 5px;">
                        <div style="width: 30%; font-weight: bold;">申請日期：</div>
                        <div style="width: 70%;">${section.date}</div>
                    </div>
                    <div style="display: flex; margin-bottom: 5px;">
                        <div style="width: 30%; font-weight: bold;">收據號碼：</div>
                        <div style="width: 70%;">${section.receiptNumber}</div>
                    </div>
                </div>

                <div style="margin-bottom: 20px;">
                    <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">支出明細</h3>
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                        <thead>
                            <tr style="border-bottom: 1px solid #000;">
                                <th style="text-align: left; padding: 5px;">項目說明</th>
                                <th style="text-align: left; padding: 5px;">金額</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${section.items.map(item => `
                                <tr>
                                    <td style="padding: 5px;">${item.description}</td>
                                    <td style="padding: 5px;">$${item.amount}</td>
                                </tr>
                            `).join('')}
                            <tr style="font-weight: bold;">
                                <td style="padding: 5px;">總計</td>
                                <td style="padding: 5px;">$${section.amount}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div style="margin-bottom: 20px;">
                    <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">用途說明</h3>
                    <div>${section.purpose}</div>
                </div>

                ${section.content ? `
                    <div style="margin-bottom: 20px;">
                        <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">補充說明</h3>
                        <div>${section.content}</div>
                    </div>
                ` : ''}

                <div style="display: flex; justify-content: space-between; margin-top: 30px;">
                    <div style="width: 45%;">
                        <div style="border-bottom: 1px solid #000; margin-bottom: 5px;">申請人簽名</div>
                        <div>日期：</div>
                    </div>
                    <div style="width: 45%;">
                        <div style="border-bottom: 1px solid #000; margin-bottom: 5px;">總務審核</div>
                        <div>日期：</div>
                    </div>
                </div>
            </div>
        `;

        const opt = {
            margin: 1,
            filename: `expense-${section.id}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save();
    };

    if (loading) {
        return <div className="text-center py-8">載入中...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">經費核銷管理</h2>
                <div className="flex gap-4">
                    <button
                        onClick={handleExportExcel}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                        匯出 Excel
                    </button>
                    <button
                        onClick={handleDeleteAll}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                        刪除本學期記錄
                    </button>
                </div>
            </div>

            {/* 分頁切換 */}
            <div className="mb-6">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        <button
                            onClick={() => setActiveTab('pending')}
                            className={`${
                                activeTab === 'pending'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                        >
                            待審核記錄
                        </button>
                        <button
                            onClick={() => setActiveTab('archived')}
                            className={`${
                                activeTab === 'archived'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                        >
                            已審核記錄
                        </button>
                    </nav>
                </div>
            </div>

            {/* 表單 */}
            {activeTab === 'pending' && (
                <form onSubmit={handleSubmit} className="mb-8 bg-gray-50 p-6 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                申請標題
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
                                申請人
                            </label>
                            <input
                                type="text"
                                value={formData.applicant}
                                onChange={(e) => setFormData({ ...formData, applicant: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                學號
                            </label>
                            <input
                                type="text"
                                value={formData.studentId}
                                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                系所
                            </label>
                            <input
                                type="text"
                                value={formData.department}
                                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                收據號碼
                            </label>
                            <input
                                type="text"
                                value={formData.receiptNumber}
                                onChange={(e) => setFormData({ ...formData, receiptNumber: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                申請日期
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
                                總金額
                            </label>
                            <input
                                type="number"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            用途說明
                        </label>
                        <textarea
                            value={formData.purpose}
                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                                支出項目
                            </label>
                            <button
                                type="button"
                                onClick={addItem}
                                className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                新增項目
                            </button>
                        </div>
                        {formData.items.map((item, index) => (
                            <div key={index} className="flex gap-4 mb-2">
                                <input
                                    type="text"
                                    value={item.description}
                                    onChange={(e) => updateItem(index, 'description', e.target.value)}
                                    placeholder="項目說明"
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                                <input
                                    type="number"
                                    value={item.amount}
                                    onChange={(e) => updateItem(index, 'amount', e.target.value)}
                                    placeholder="金額"
                                    className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                    min="0"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeItem(index)}
                                    className="px-3 py-2 text-red-600 hover:text-red-900"
                                >
                                    刪除
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            補充說明
                        </label>
                        <textarea
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                        />
                    </div>

                    <div className="flex justify-end gap-4">
                        <button
                            type="button"
                            onClick={resetForm}
                            className="px-4 py-2 text-gray-600 hover:text-gray-800"
                        >
                            重置
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            {editingId ? '更新申請' : '新增申請'}
                        </button>
                    </div>
                </form>
            )}

            {/* 記錄列表 */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                標題
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                申請人
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                金額
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                日期
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                狀態
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                操作
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {(activeTab === 'pending' ? sections : archivedSections).map((section) => (
                            <tr key={section.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                        {section.title}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {section.applicant}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        ${section.amount}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {section.date}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        section.status === 'approved' ? 'bg-green-100 text-green-800' :
                                        section.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                        'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {section.status === 'approved' ? '已核准' :
                                         section.status === 'rejected' ? '已駁回' :
                                         '待審核'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button
                                        onClick={() => generatePDF(section)}
                                        className="text-blue-600 hover:text-blue-900 mr-4"
                                    >
                                        下載 PDF
                                    </button>
                                    <button
                                        onClick={() => handleViewDetails(section)}
                                        className="text-blue-600 hover:text-blue-900 mr-4"
                                    >
                                        查看
                                    </button>
                                    {activeTab === 'pending' && (
                                        <>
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
                                                onClick={() => handleArchive(section.id)}
                                                className="text-gray-600 hover:text-gray-900"
                                            >
                                                封存
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 詳細內容模態框 */}
            {selectedApplication && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
                    <div className="relative top-20 mx-auto p-5 border w-4/5 shadow-lg rounded-md bg-white">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900">
                                經費核銷申請詳細內容
                            </h3>
                            <button
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-500"
                            >
                                <span className="sr-only">關閉</span>
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">申請標題</p>
                                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.title}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">申請人</p>
                                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.applicant}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">學號</p>
                                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.studentId}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">系所</p>
                                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.department}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">收據號碼</p>
                                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.receiptNumber}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">申請日期</p>
                                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.date}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">總金額</p>
                                    <p className="mt-1 text-sm text-gray-900">${selectedApplication.amount}</p>
                                </div>
                            </div>
                            
                            <div>
                                <p className="text-sm font-medium text-gray-500">用途說明</p>
                                <p className="mt-1 text-sm text-gray-900">{selectedApplication.purpose}</p>
                            </div>
                            
                            <div>
                                <p className="text-sm font-medium text-gray-500">支出項目</p>
                                <div className="mt-2 border rounded-md">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    項目說明
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    金額
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {selectedApplication.items.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {item.description}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        ${item.amount}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            
                            <div>
                                <p className="text-sm font-medium text-gray-500">補充說明</p>
                                <div className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                                    {selectedApplication.content}
                                </div>
                            </div>
                            
                            {activeTab === 'pending' && (
                                <div className="flex justify-end gap-4">
                                    <button
                                        onClick={() => handleStatusChange(selectedApplication.id, 'rejected')}
                                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                                    >
                                        駁回
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(selectedApplication.id, 'approved')}
                                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                                    >
                                        核准
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExpenseManager; 