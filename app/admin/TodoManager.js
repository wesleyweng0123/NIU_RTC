'use client';

import { useState, useEffect } from 'react';

const TodoManager = () => {
    const [todos, setTodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        assignedTo: '',
        status: 'pending'
    });

    useEffect(() => {
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            setLoading(true);
            // For now, we'll use localStorage since there's no API endpoint
            const storedTodos = localStorage.getItem('todos');
            if (storedTodos) {
                setTodos(JSON.parse(storedTodos));
            }
        } catch (error) {
            console.error('Error fetching todos:', error);
            setTodos([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const newTodo = {
                id: editingId || Date.now().toString(),
                ...formData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            const updatedTodos = editingId
                ? todos.map(todo => todo.id === editingId ? newTodo : todo)
                : [...todos, newTodo];

            // Save to localStorage for now
            localStorage.setItem('todos', JSON.stringify(updatedTodos));
            setTodos(updatedTodos);
            resetForm();
        } catch (error) {
            console.error('Error updating todos:', error);
            alert('更新失敗，請稍後再試');
        }
    };

    const handleEdit = (todo) => {
        setEditingId(todo.id);
        setFormData({
            title: todo.title,
            description: todo.description,
            priority: todo.priority,
            dueDate: todo.dueDate,
            assignedTo: todo.assignedTo,
            status: todo.status
        });
    };

    const handleDelete = (id) => {
        if (window.confirm('確定要刪除這個待辦事項嗎？')) {
            const updatedTodos = todos.filter(todo => todo.id !== id);
            localStorage.setItem('todos', JSON.stringify(updatedTodos));
            setTodos(updatedTodos);
        }
    };

    const handleStatusChange = (id, newStatus) => {
        const updatedTodos = todos.map(todo => 
            todo.id === id ? { ...todo, status: newStatus, updatedAt: new Date().toISOString() } : todo
        );
        localStorage.setItem('todos', JSON.stringify(updatedTodos));
        setTodos(updatedTodos);
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            title: '',
            description: '',
            priority: 'medium',
            dueDate: '',
            assignedTo: '',
            status: 'pending'
        });
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'text-red-600 bg-red-100';
            case 'medium': return 'text-yellow-600 bg-yellow-100';
            case 'low': return 'text-green-600 bg-green-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'text-green-600 bg-green-100';
            case 'in-progress': return 'text-blue-600 bg-blue-100';
            case 'pending': return 'text-yellow-600 bg-yellow-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    {editingId ? '編輯待辦事項' : '新增待辦事項'}
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                標題 *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="輸入待辦事項標題"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                優先級
                            </label>
                            <select
                                value={formData.priority}
                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="low">低</option>
                                <option value="medium">中</option>
                                <option value="high">高</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                截止日期
                            </label>
                            <input
                                type="date"
                                value={formData.dueDate}
                                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                負責人
                            </label>
                            <input
                                type="text"
                                value={formData.assignedTo}
                                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="輸入負責人姓名"
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            描述
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="輸入待辦事項詳細描述"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            狀態
                        </label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="pending">待處理</option>
                            <option value="in-progress">進行中</option>
                            <option value="completed">已完成</option>
                        </select>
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
                            {editingId ? '更新待辦事項' : '新增待辦事項'}
                        </button>
                    </div>
                </form>
            </div>

            {/* 待辦事項列表 */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">待辦事項列表</h3>
                </div>
                
                {todos.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                        目前沒有待辦事項
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {todos.map((todo) => (
                            <div key={todo.id} className="p-6 hover:bg-gray-50">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h4 className="text-lg font-medium text-gray-900">
                                                {todo.title}
                                            </h4>
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(todo.priority)}`}>
                                                {todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低'}
                                            </span>
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(todo.status)}`}>
                                                {todo.status === 'pending' ? '待處理' : todo.status === 'in-progress' ? '進行中' : '已完成'}
                                            </span>
                                        </div>
                                        
                                        {todo.description && (
                                            <p className="text-gray-600 mb-3">{todo.description}</p>
                                        )}
                                        
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            {todo.dueDate && (
                                                <span>截止日期: {new Date(todo.dueDate).toLocaleDateString('zh-TW')}</span>
                                            )}
                                            {todo.assignedTo && (
                                                <span>負責人: {todo.assignedTo}</span>
                                            )}
                                            <span>建立時間: {new Date(todo.createdAt).toLocaleDateString('zh-TW')}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 ml-4">
                                        <select
                                            value={todo.status}
                                            onChange={(e) => handleStatusChange(todo.id, e.target.value)}
                                            className="px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        >
                                            <option value="pending">待處理</option>
                                            <option value="in-progress">進行中</option>
                                            <option value="completed">已完成</option>
                                        </select>
                                        
                                        <button
                                            onClick={() => handleEdit(todo)}
                                            className="text-blue-600 hover:text-blue-900 text-sm"
                                        >
                                            編輯
                                        </button>
                                        
                                        <button
                                            onClick={() => handleDelete(todo.id)}
                                            className="text-red-600 hover:text-red-900 text-sm"
                                        >
                                            刪除
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TodoManager; 