'use client';
import { useEffect } from 'react';
import $ from 'jquery';

export default function Gallery() {
    useEffect(() => {
        // 使用 jQuery 優化頁面動畫
        $(document).ready(function() {
            // 淡入效果
            $('.fade-in').hide().fadeIn(1000);

            // 載入 Instagram 嵌入腳本
            const script = document.createElement('script');
            script.src = '//www.instagram.com/embed.js';
            script.async = true;
            document.body.appendChild(script);

            // 監聽 Instagram 嵌入腳本載入完成
            script.onload = () => {
                if (window.instgrm) {
                    window.instgrm.Embeds.process();
                }
            };
        });
    }, []);

    return (
        <div className="container mx-auto px-4 py-8 fade-in">
            <h1 className="text-3xl font-bold mb-8 text-center">活動相簿</h1>

            {/* Instagram 檔案嵌入 */}
            <div className="max-w-6xl mx-auto">
                {/* 查看更多連結 - 移到上方 */}
                <div className="text-center mb-8">
                    <a 
                        href="https://www.instagram.com/niu_railway/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-300"
                    >
                        查看更多相片
                    </a>
                </div>

                <div className="bg-white rounded-lg shadow-md p-4">
                    <blockquote 
                        className="instagram-media" 
                        data-instgrm-permalink="https://www.instagram.com/niu_railway/"
                        data-instgrm-version="14"
                        style={{
                            background: '#FFF',
                            border: '0',
                            borderRadius: '3px',
                            boxShadow: '0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15)',
                            margin: '1px',
                            maxWidth: '100%',
                            minWidth: '326px',
                            padding: '0',
                            width: 'calc(100% - 2px)',
                            height: '800px' // 增加高度以顯示更多內容
                        }}
                    >
                        <div style={{ padding: '16px' }}>
                            <div style={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center'
                            }}>
                                <div style={{
                                    backgroundColor: '#F4F4F4',
                                    borderRadius: '50%',
                                    flexGrow: '0',
                                    height: '40px',
                                    marginRight: '14px',
                                    width: '40px'
                                }}></div>
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    flexGrow: '1',
                                    justifyContent: 'center'
                                }}>
                                    <div style={{
                                        backgroundColor: '#F4F4F4',
                                        borderRadius: '4px',
                                        flexGrow: '0',
                                        height: '14px',
                                        marginBottom: '6px',
                                        width: '100px'
                                    }}></div>
                                    <div style={{
                                        backgroundColor: '#F4F4F4',
                                        borderRadius: '4px',
                                        flexGrow: '0',
                                        height: '14px',
                                        width: '60px'
                                    }}></div>
                                </div>
                            </div>
                            <div style={{
                                backgroundColor: '#F4F4F4',
                                borderRadius: '4px',
                                flexGrow: '0',
                                height: '200px',
                                margin: '12px 0',
                                width: '100%'
                            }}></div>
                            <div style={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginTop: '4px'
                            }}>
                                <div style={{
                                    backgroundColor: '#F4F4F4',
                                    borderRadius: '50%',
                                    height: '20px',
                                    width: '20px',
                                    marginRight: '8px'
                                }}></div>
                                <div style={{
                                    backgroundColor: '#F4F4F4',
                                    borderRadius: '4px',
                                    flexGrow: '0',
                                    height: '14px',
                                    width: '100px'
                                }}></div>
                            </div>
                        </div>
                    </blockquote>
                </div>
            </div>
        </div>
    );
} 