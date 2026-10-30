'use client';

import Head from 'next/head';

export default function SEO({ 
  title = '國立宜蘭大學鐵道暨交通研究社',
  description = '讓大家更認識各式交通工具與道路規劃所使用的技術，尤其是鐵道相關的知識、歷史和發展趨勢。',
  image = '/logo.png',
  url = 'https://railway.niu.edu.tw',
  type = 'website'
}) {
  const fullTitle = `${title} | 國立宜蘭大學鐵道暨交通研究社`;

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      
      {/* Additional Meta Tags */}
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#3B82F6" />
      <link rel="icon" href="/favicon.png" />
      <link rel="canonical" href={url} />
    </Head>
  );
} 