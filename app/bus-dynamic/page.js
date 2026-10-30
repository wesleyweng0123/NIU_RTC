'use client';

import { useState, useEffect } from 'react';
import { getBusRoutes } from '@/lib/tdxService';
import BusDynamicCard from '../components/bus/BusDynamicCard';

const BusDynamicPage = () => {
    const [activeTab, setActiveTab] = useState('toUniversity');
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRoutes = async () => {
            try {
                console.log('Fetching routes...');
                const data = await getBusRoutes();
                console.log('Received routes data:', data);
                
                // 檢查第一條路線的結構
                if (data && data.length > 0) {
                    console.log('First route structure:', {
                        routeId: data[0].RouteID,
                        routeName: data[0].RouteName,
                        stops: data[0].Stops,
                        subRoutes: data[0].SubRoutes
                    });
                }
                
                setRoutes(data);
            } catch (error) {
                console.error('Error fetching routes:', error);
                setError('無法載入路線資料');
            } finally {
                setLoading(false);
            }
        };

        fetchRoutes();
    }, []);

    // 以中文路線名稱過濾
    const targetRouteNames = ['751', '753', '771', '771A', '772', '772A', '1786'];

    const filterRoutes = (routeNames, isToUniversity) => {
        const filtered = routes.filter(route => {
            const name = route.RouteName?.Zh_tw?.replace(/\s/g, '');
            const isTargetRoute = routeNames.includes(name);
            
            // 根據路線名稱判斷方向
            let isCorrectDirection = false;
            if (isToUniversity) {
                // 往宜蘭大學方向
                isCorrectDirection = true;
            } else {
                // 往宜蘭轉運站方向
                isCorrectDirection = true;
            }

            console.log('Route check:', {
                name,
                routeId: route.RouteID,
                isTargetRoute,
                isCorrectDirection
            });

            return isTargetRoute && isCorrectDirection;
        });

        console.log('Filtered routes:', filtered);
        return filtered;
    };

    const sortRoutesByTime = (routes) => {
        return [...routes].sort((a, b) => {
            const aData = a.realTimeData;
            const bData = b.realTimeData;

            // 如果兩者都沒有即時資料，保持原有順序
            if (!aData && !bData) return 0;
            
            // 如果只有一個有即時資料，有資料的排前面
            if (!aData) return 1;
            if (!bData) return -1;

            // 如果兩者都有即時資料，比較預估時間
            const aTime = aData.EstimateTime || Infinity;
            const bTime = bData.EstimateTime || Infinity;

            // 如果預估時間相同，比較車號
            if (aTime === bTime) {
                return (aData.PlateNumb || '').localeCompare(bData.PlateNumb || '');
            }

            return aTime - bTime;
        });
    };

    const renderToUniversity = () => (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-bold mb-4">宜蘭轉運站</h2>
                <div className="space-y-4">
                    {sortRoutesByTime(filterRoutes(targetRouteNames, true))
                        .map(route => (
                            <BusDynamicCard
                                key={route.RouteID}
                                route={route}
                                stopName="宜蘭轉運站"
                            />
                        ))}
                </div>
            </div>
            <div>
                <h2 className="text-xl font-bold mb-4">宜蘭火車站(光復路)</h2>
                <div className="space-y-4">
                    {sortRoutesByTime(filterRoutes(['1786'], true))
                        .map(route => (
                            <BusDynamicCard
                                key={route.RouteID}
                                route={route}
                                stopName="宜蘭火車站(光復路)"
                            />
                        ))}
                </div>
            </div>
        </div>
    );

    const renderToStation = () => (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-bold mb-4">宜蘭大學</h2>
                <div className="space-y-4">
                    {sortRoutesByTime(filterRoutes(targetRouteNames, false))
                        .map(route => (
                            <BusDynamicCard
                                key={route.RouteID}
                                route={route}
                                stopName="宜蘭大學"
                                isSpecialLocation={['751', '753', '1786'].includes(route.RouteName?.Zh_tw?.replace(/\s/g, ''))}
                            />
                        ))}
                </div>
            </div>
            <div>
                <h2 className="text-xl font-bold mb-4">宜中路</h2>
                <div className="space-y-4">
                    {sortRoutesByTime(filterRoutes(['771', '771A'], false))
                        .map(route => (
                            <BusDynamicCard
                                key={route.RouteID}
                                route={route}
                                stopName="宜中路"
                            />
                        ))}
                </div>
            </div>
        </div>
    );

    const renderHighwayBus = () => (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-bold mb-4">北北基桃區域往宜蘭</h2>
                <div className="space-y-4">
                    {/* 實作國道客運路線顯示 */}
                </div>
            </div>
            <div>
                <h2 className="text-xl font-bold mb-4">宜蘭往北北基桃區域</h2>
                <div className="space-y-4">
                    {/* 實作國道客運路線顯示 */}
                </div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-4">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                        <p className="mt-4 text-gray-600">載入中...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-4">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center py-8">
                        <p className="text-red-500">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex space-x-4 mb-6">
                        <button
                            onClick={() => setActiveTab('toUniversity')}
                            className={`px-4 py-2 rounded-lg ${
                                activeTab === 'toUniversity'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            往宜蘭大學
                        </button>
                        <button
                            onClick={() => setActiveTab('toStation')}
                            className={`px-4 py-2 rounded-lg ${
                                activeTab === 'toStation'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            往宜蘭轉運站
                        </button>
                        <button
                            onClick={() => setActiveTab('highwayBus')}
                            className={`px-4 py-2 rounded-lg ${
                                activeTab === 'highwayBus'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            北宜國道客運
                        </button>
                    </div>

                    {activeTab === 'toUniversity' && renderToUniversity()}
                    {activeTab === 'toStation' && renderToStation()}
                    {activeTab === 'highwayBus' && renderHighwayBus()}
                </div>
            </div>
        </div>
    );
};

export default BusDynamicPage; 