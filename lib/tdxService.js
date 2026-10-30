// 配置常數
const CONFIG = {
    API: {
        BASE_URL: 'https://tdx.transportdata.tw/api/basic/v2',
        AUTH_URL: 'https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token'
    },
    AUTH: {
        MAX_RETRIES: 3,
        RETRY_DELAY: 2000,
        TOKEN_REFRESH_THRESHOLD: 5 * 60 * 1000 // 5分鐘前更新token
    },
    REQUEST: {
        MAX_RETRIES: 3,
        RETRY_DELAY: 2000,
        MAX_PARALLEL_REQUESTS: 5,
        INTERVAL: 2000
    },
    RATE_LIMIT: {
        INITIAL_DELAY: 5000,
        MAX_DELAY: 30000,
        RESET_WINDOW: 60000,
        BACKOFF_MULTIPLIER: 2
    },
    CACHE: {
        DURATION: 30 * 1000, // 30秒快取
        BATCH_REQUEST_DELAY: 1000
    }
};

// 快取管理
class CacheManager {
    constructor() {
        this.cache = new Map();
        this.batchRequestTimeout = null;
        this.pendingBatchRequests = new Map();
    }

    get(key) {
        const item = this.cache.get(key);
        if (!item) return null;
        if (Date.now() - item.timestamp > CONFIG.CACHE.DURATION) {
            this.cache.delete(key);
            return null;
        }
        return item.data;
    }

    set(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    clear() {
        this.cache.clear();
    }
}

// API 客戶端
class TDXClient {
    constructor() {
        this.authToken = null;
        this.tokenExpiry = null;
        this.requestQueue = [];
        this.lastRequestTime = 0;
        this.currentRequests = 0;
        this.rateLimitResetTime = null;
        this.consecutiveRateLimitErrors = 0;
        this.cacheManager = new CacheManager();
    }

    async getAuthToken() {
        try {
            if (this.authToken && this.tokenExpiry && 
                Date.now() < this.tokenExpiry - CONFIG.AUTH.TOKEN_REFRESH_THRESHOLD) {
                return this.authToken;
            }

            const params = new URLSearchParams({
                grant_type: 'client_credentials',
                client_id: process.env.NEXT_PUBLIC_TDX_CLIENT_ID,
                client_secret: process.env.NEXT_PUBLIC_TDX_CLIENT_SECRET
            });

            const response = await fetch(CONFIG.API.AUTH_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: params
            });

            if (!response.ok) {
                throw new Error(`Authentication failed: ${response.status}`);
            }

            const data = await response.json();
            this.authToken = data.access_token;
            this.tokenExpiry = Date.now() + (data.expires_in * 1000);
            return this.authToken;
        } catch (error) {
            console.error('Error getting auth token:', error);
            throw new Error('無法取得認證令牌');
        }
    }

    async makeRequest(endpoint, retryCount = 0) {
        try {
            if (this.rateLimitResetTime && Date.now() < this.rateLimitResetTime) {
                await new Promise(resolve => 
                    setTimeout(resolve, this.rateLimitResetTime - Date.now())
                );
            }

            const token = await this.getAuthToken();
            const url = `${CONFIG.API.BASE_URL}${endpoint}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                return this.handleErrorResponse(response, endpoint, retryCount);
            }

            this.resetRateLimit();
            const data = await response.json();
            return data;
        } catch (error) {
            if (retryCount < CONFIG.REQUEST.MAX_RETRIES) {
                await new Promise(resolve => 
                    setTimeout(resolve, CONFIG.REQUEST.RETRY_DELAY)
                );
                return this.makeRequest(endpoint, retryCount + 1);
            }
            throw error;
        }
    }

    handleErrorResponse(response, endpoint, retryCount) {
        if (response.status === 401 && retryCount < CONFIG.REQUEST.MAX_RETRIES) {
            this.authToken = null;
            return this.makeRequest(endpoint, retryCount + 1);
        }

        if (response.status === 429) {
            this.handleRateLimit(retryCount);
            return this.makeRequest(endpoint, retryCount + 1);
        }

        throw new Error(`API request failed: ${response.status}`);
    }

    handleRateLimit(retryCount) {
        this.consecutiveRateLimitErrors++;
        const waitTime = Math.min(
            CONFIG.RATE_LIMIT.INITIAL_DELAY * 
            Math.pow(CONFIG.RATE_LIMIT.BACKOFF_MULTIPLIER, retryCount),
            CONFIG.RATE_LIMIT.MAX_DELAY
        );
        this.rateLimitResetTime = Date.now() + CONFIG.RATE_LIMIT.RESET_WINDOW;
        return new Promise(resolve => setTimeout(resolve, waitTime));
    }

    resetRateLimit() {
        this.consecutiveRateLimitErrors = 0;
        this.rateLimitResetTime = null;
    }

    // 公車相關 API
    async getBusRoutes(city = 'YilanCounty') {
        const cacheKey = `routes_${city}`;
        const cached = this.cacheManager.get(cacheKey);
        if (cached) return cached;

        const data = await this.makeRequest(`/Bus/Route/City/${city}?$format=JSON`);
        this.cacheManager.set(cacheKey, data);
        return data;
    }

    async getBusRouteStops(city = 'YilanCounty', routeId) {
        const cacheKey = `stops_${city}_${routeId}`;
        const cached = this.cacheManager.get(cacheKey);
        if (cached) return cached;

        const data = await this.makeRequest(`/Bus/StopOfRoute/City/${city}/${routeId}`);
        this.cacheManager.set(cacheKey, data);
        return data;
    }

    async getBusRealTime(routeId) {
        const cacheKey = `realtime_${routeId}`;
        const cached = this.cacheManager.get(cacheKey);
        if (cached) return cached;

        const data = await this.makeRequest(`/Bus/RealTimeNearStop/City/YilanCounty/${routeId}`);
        this.cacheManager.set(cacheKey, data);
        return data;
    }

    clearCache() {
        this.cacheManager.clear();
    }
}

// 創建單例實例
const tdxClient = new TDXClient();

// 導出函數
export const getBusRoutes = (city) => tdxClient.getBusRoutes(city);
export const getBusRouteStops = (city, routeId) => tdxClient.getBusRouteStops(city, routeId);
export const getBusRealTime = (routeId) => tdxClient.getBusRealTime(routeId);
export const clearRealTimeCache = () => tdxClient.clearCache();

// 新增：取得所有公車站牌
export const getBusStops = async (city = 'YilanCounty') => {
    return tdxClient.makeRequest(`/Bus/Stop/City/${city}`);
};

// 新增：取得公車時刻表
export const getBusSchedule = async (city = 'YilanCounty', routeId) => {
    return tdxClient.makeRequest(`/Bus/Schedule/City/${city}/${routeId}`);
};

// 新增：取得公車路線圖
export const getBusRouteMap = async (city = 'YilanCounty', routeId) => {
    return tdxClient.makeRequest(`/Bus/RouteMap/City/${city}/${routeId}`);
};

// 新增：取得特定站牌的公車路線
export const getBusRoutesByStop = async (city = 'YilanCounty', stopName) => {
    const filter = `Stops/any(s:s/StopName/Zh_tw eq '${stopName}')`;
    return tdxClient.makeRequest(`/Bus/Route/City/${city}?$filter=${encodeURIComponent(filter)}`);
};

// 新增：取得多個站牌的公車路線
export const getBusRoutesByMultipleStops = async (city = 'YilanCounty', stopNames) => {
    const filter = stopNames.map(name => `Stops/any(s:s/StopName/Zh_tw eq '${name}')`).join(' or ');
    return tdxClient.makeRequest(`/Bus/Route/City/${city}?$filter=${encodeURIComponent(filter)}`);
};

// 新增：取得途經特定站牌的公車路線
export const getBusRoutesPassingStop = async (city = 'YilanCounty', stopName) => {
    const filter = `Stops/any(s:s/StopName/Zh_tw eq '${stopName}')`;
    return tdxClient.makeRequest(`/Bus/Route/City/${city}?$filter=${encodeURIComponent(filter)}`);
};

// lib/logger.js
export const logger = {
    info: (message, data) => console.log(`[INFO] ${message}`, data),
    error: (message, error) => console.error(`[ERROR] ${message}`, error),
    warn: (message, data) => console.warn(`[WARN] ${message}`, data)
}; 