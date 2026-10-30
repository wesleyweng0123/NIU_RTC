'use client';

import Image from 'next/image';

export default function Knowledge() {
  const categories = [
    {
      title: "鐵道知識",
      articles: [
        {
          title: "台灣鐵道發展簡史",
          description: "從清代到現代，台灣鐵道的演進歷程，介紹重要路線、技術革新與鐵道對台灣社會的影響。",
          image: "/images/railway-history.jpg"
        },
        {
          title: "鐵道安全知識",
          description: "搭乘火車時需要注意的安全事項，包括月台安全、列車禮儀與緊急應變措施。",
          image: "/images/railway-safety.jpg"
        },
        {
          title: "鐵道車輛介紹",
          description: "認識台灣鐵道常見的車輛類型，包含電力機車、柴電機車、客車與貨車等。",
          image: "/images/railway-vehicles.jpg"
        },
        {
          title: "鐵道號誌系統",
          description: "了解鐵道號誌的種類與意義，以及現代化號誌系統的運作原理。",
          image: "/images/railway-signals.jpg"
        }
      ]
    },
    {
      title: "交通規劃",
      articles: [
        {
          title: "道路設計原則",
          description: "現代道路設計的基本原則與考量因素，包含人本交通、車流管理與永續發展。",
          image: "/images/road-design.jpg"
        },
        {
          title: "交通號誌系統",
          description: "認識各種交通號誌的意義與重要性，並介紹號誌設計與配置的實務經驗。",
          image: "/images/traffic-signals.jpg"
        },
        {
          title: "都市交通規劃",
          description: "探討都市交通規劃的策略與方法，包含大眾運輸、自行車道與人行空間的整合。",
          image: "/images/urban-transport.jpg"
        },
        {
          title: "智慧交通系統",
          description: "介紹智慧交通系統的發展與應用，包含車聯網、即時資訊與交通管理。",
          image: "/images/smart-transport.jpg"
        }
      ]
    },
    {
      title: "交通安全",
      articles: [
        {
          title: "行人安全守則",
          description: "行人應注意的交通安全事項，包括過馬路、夜間行走與防範危險的技巧。",
          image: "/images/pedestrian-safety.jpg"
        },
        {
          title: "自行車安全指南",
          description: "騎乘自行車時的安全注意事項，包含裝備檢查、路權觀念與事故預防。",
          image: "/images/bicycle-safety.jpg"
        },
        {
          title: "機車安全駕駛",
          description: "機車騎士必備的安全知識，包含防禦性駕駛、安全配備與路況應變。",
          image: "/images/motorcycle-safety.jpg"
        },
        {
          title: "汽車安全駕駛",
          description: "汽車駕駛的安全要點，包含車輛檢查、安全距離與特殊路況處理。",
          image: "/images/car-safety.jpg"
        }
      ]
    },
    {
      title: "交通科技",
      articles: [
        {
          title: "電動車發展趨勢",
          description: "探討電動車技術的演進、充電設施與未來發展方向。",
          image: "/images/electric-vehicles.jpg"
        },
        {
          title: "自動駕駛技術",
          description: "認識自動駕駛技術的發展現況、應用領域與未來展望。",
          image: "/images/autonomous-driving.jpg"
        },
        {
          title: "智慧型運輸系統",
          description: "介紹智慧型運輸系統的組成、功能與實際應用案例。",
          image: "/images/its.jpg"
        },
        {
          title: "交通大數據應用",
          description: "探討大數據在交通領域的應用，包含交通預測、路況分析與決策支援。",
          image: "/images/traffic-data.jpg"
        }
      ]
    }
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">交通知識</h1>
      <p className="text-gray-700 mb-6 max-w-2xl">
        交通知識是現代生活不可或缺的一環，無論是日常通勤、旅遊還是未來職涯發展，了解鐵道、道路設計與交通安全都能讓我們更安全、更有效率地移動。希望透過本頁面，讓大家獲得實用且有趣的交通相關知識。
      </p>
      <div className="space-y-8">
        {categories.map((category, index) => (
          <section key={index}>
            <h2 className="text-2xl font-semibold mb-4">{category.title}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {category.articles.map((article, articleIndex) => (
                <div key={articleIndex} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
                  <div className="aspect-w-16 aspect-h-9 bg-gray-100 relative">
                    {article.image && (
                      <Image 
                        src={article.image} 
                        alt={article.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-2">{article.title}</h3>
                    <p className="text-gray-600 mb-3 text-sm">{article.description}</p>
                    <button className="text-blue-600 hover:text-blue-800 transition duration-300 text-sm">
                      閱讀更多 →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
        
        {/* 知識分享區 */}
        <section className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-3">知識分享</h2>
          <p className="text-gray-700 mb-4 text-sm">
            我們歡迎所有對交通領域有興趣的同學分享您的知識和經驗。如果您有想要分享的主題、文章或有任何交通相關問題，請聯繫我們，讓我們一起豐富這個知識平台。
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700 transition duration-300">
              分享知識
            </button>
            <button className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded text-sm hover:bg-gray-200 transition duration-300">
              提問
            </button>
          </div>
        </section>
      </div>
    </div>
  );
} 