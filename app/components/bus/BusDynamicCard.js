'use client';

import { useState, useEffect, useCallback } from 'react';
import { getBusRealTime, clearRealTimeCache } from '@/lib/tdxService';

const BusDynamicCard = ({ route, stopName, isSpecialLocation = false }) => {
    const [realTimeData, setRealTimeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);

    const fetchRealTimeData = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getBusRealTime(route.RouteID);
            if (data) {
                // 過濾特定站牌的資料
                const stopData = data.filter(bus => 
                    bus.StopName?.Zh_tw === stopName
                );
                setRealTimeData(stopData[0]); // 只取第一筆資料
                setLastUpdate(new Date());
            }
        } catch (error) {
            console.error('Error fetching real-time data:', error);
            setError('無法取得即時資訊');
        } finally {
            setLoading(false);
        }
    }, [route.RouteID, stopName]);

    useEffect(() => {
        fetchRealTimeData();
        
        // 每分鐘更新一次資料
        const interval = setInterval(fetchRealTimeData, 60000);
        
        // 當組件卸載時清除快取
        return () => {
            clearInterval(interval);
            clearRealTimeCache();
        };
    }, [fetchRealTimeData]);

    const formatTime = (estimateTime) => {
        if (!estimateTime) return '未發車';
        const minutes = Math.ceil(estimateTime / 60);
        return minutes <= 0 ? '即將到站' : `${minutes} 分鐘`;
    };

    const getStatusColor = () => {
        if (!realTimeData) return 'bg-gray-100';
        if (realTimeData.StopStatus === 1) return 'bg-gray-100';
        if (!realTimeData.EstimateTime) return 'bg-yellow-50';
        return 'bg-blue-50';
    };

    const getTaiwanBusUrl = (routeId) => {
        return `https://www.taiwanbus.tw/Route/RouteInfo?routeId=${routeId}`;
    };

    const getRouteMapLink = (routeId) => {
        // 移除 A/B 後綴，保留前導零
        const cleanRouteId = routeId.replace(/[AB]$/, '');
        return `https://www.taiwanbus.tw/MISUploadData/Schematic/file/${cleanRouteId}.jpg`;
    };

    const formatLastUpdate = (date) => {
        if (!date) return '';
        return date.toLocaleTimeString('zh-TW', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    // 生成時刻表連結
    const getScheduleLink = (routeId) => {
        // 處理路線 ID 和分支
        const routeBranch = routeId.includes('A') ? 'A' : 
                          routeId.includes('B') ? 'B' : '0';
        const cleanRouteId = routeId.replace(/[AB]$/, ''); // 只移除 A/B 後綴，保留前導零
        
        // 格式化日期為 YYYY/MM/DD
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const formattedDate = `${year}/${month}/${day}`;

        // 生成連結
        return `https://www.taiwanbus.tw/eBUSPage/json/TimeTableAPIByWeek.aspx?RouteId=${cleanRouteId}&RouteBranch=${routeBranch}&SearchDate=${formattedDate}`;
    };

    return (
        <div className={`p-4 rounded-lg shadow-sm ${isSpecialLocation ? 'bg-yellow-50' : getStatusColor()} transition-colors`}>
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-semibold">{route.RouteName.Zh_tw}</h3>
                        <span className="text-sm text-gray-500">({route.RouteID})</span>
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                        站牌：{stopName}
                    </div>
                    {lastUpdate && (
                        <div className="mt-1 text-xs text-gray-400">
                            更新時間：{formatLastUpdate(lastUpdate)}
                        </div>
                    )}
                </div>
                <div className="text-right">
                    {loading ? (
                        <div className="text-gray-500">載入中...</div>
                    ) : error ? (
                        <div className="text-red-500">無法取得資訊</div>
                    ) : realTimeData ? (
                        <>
                            <div className="text-lg font-medium">
                                {formatTime(realTimeData.EstimateTime)}
                            </div>
                            <div className="text-sm text-gray-600">
                                車號：{realTimeData.PlateNumb || '未知'}
                            </div>
                        </>
                    ) : (
                        <div className="text-gray-500">無即時資訊</div>
                    )}
                </div>
            </div>
            <div className="mt-2 flex space-x-2 text-sm">
                <a
                    href={getScheduleLink(route.RouteID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                >
                    時刻表
                </a>
                <span className="text-gray-300">|</span>
                <a
                    href={getRouteMapLink(route.RouteID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                >
                    路線圖
                </a>
            </div>
        </div>
    );
};

export default BusDynamicCard;