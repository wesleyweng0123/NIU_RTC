export default function About() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col items-center mb-6">
                <img src="/logo.png" alt="社徽" className="h-28 w-28 mb-4" />
                <h1 className="text-4xl font-bold mb-8">關於社團</h1>
            </div>
            
            <div className="space-y-8">
                <section>
                    <h2 className="text-3xl font-bold mb-4">社團簡史</h2>
                    <p className="text-xl text-gray-700 leading-relaxed">
                        國立宜蘭大學鐵道暨交通研究社成立於2025年，由一群熱愛鐵道與交通的學生自發組成。隨著時代演進，社團逐漸發展成為校內重要的學術與文化交流平台。我們積極舉辦各類講座、工作坊、校外參訪與文化保存活動，致力於推廣鐵道與交通知識，並與校內外相關單位合作，提升學生對交通議題的關注與參與。
                    </p>
                </section>

                <section>
                    <h2 className="text-3xl font-bold mb-4">社團宗旨</h2>
                    <p className="text-xl text-gray-700 leading-relaxed">
                        讓大家更認識各式交通工具與道路規劃所使用的技術，尤其是鐵道相關的知識、歷史和發展趨勢。透過討論、講座、工作坊和實作活動，讓社員更深入了解交通領域，培養對這方面的興趣和專業能力，保存及傳承鐵道及交通的歷史與文化。
                        <br /><br />
                        社團也重視跨領域學習與多元交流，鼓勵社員參與不同領域的活動，拓展視野，並將所學應用於實際生活與未來職涯。
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold mb-4">社團目標</h2>
                    <ul className="list-disc list-inside space-y-2 text-gray-700">
                        <li>讓學校裡對鐵道文化、交通運具、公路設計有興趣的學生能夠有一個地方討論、互相交流以及學習。</li>
                        <li>傳遞正確的交通安全相關知識，提升學生與社會大眾的交通安全意識。</li>
                        <li>保存與保護鐵道文化相關文物，增進大眾對鐵道及交通領域能有更深一層的了解。</li>
                        <li>本社行有餘力之時，得以回饋宜蘭社會，回饋方式不拘，積極參與地方公益與文化推廣。</li>
                    </ul>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold mb-4">社團價值與影響</h2>
                    <p className="text-gray-700 leading-relaxed">
                        本社團不僅是學術知識的交流平台，更是培養學生團隊合作、領導能力與社會責任感的重要場所。許多畢業社員在交通、運輸、都市規劃等領域發光發熱，將在社團所學應用於職場與社會。
                        <br /><br />
                        社團也積極參與校內外活動，推動鐵道文化保存與交通安全教育，對宜蘭地區及全台灣的交通發展與文化傳承產生正面影響。
                    </p>
                </section>

                <section>
                    <h2 className="text-2xl font-semibold mb-4">聯絡資訊</h2>
                    <div className="bg-gray-50 p-6 rounded-lg">
                        <ul className="space-y-3 text-gray-700">
                            <li><strong>社團信箱：</strong>aca35@ems.niu.edu.tw</li>
                            <li><strong>社團辦公室：</strong>國立宜蘭大學學生活動中心</li>
                            <li><strong>地址：</strong>宜蘭縣宜蘭市神農路一段1號</li>
                        </ul>
                    </div>
                </section>
            </div>
        </div>
    );
} 