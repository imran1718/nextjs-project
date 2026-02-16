// import React from 'react';
// import Head from 'next/head';
// import api from '../../utils/api.utils';
// import { apiUrls } from '../../utils/constants/api.constants';
// import ProductList from "../ProductList";
// import { env } from "../../config/env.config";
// import axios from "axios";
// export default function ConcernPage({ brandSlug, catadata }) {
//   return (
//     <>
//       <Head>
//         <title>{catadata?.metaTitle || 'Cureka'}</title>
//         <meta name="description" content={catadata?.metaDescription || 'Cureka'} />
//         <link rel="canonical" href={`https://yourdomain.com/concern/${brandSlug}`} />
//         <link rel="icon" href="/fav.png" />
//         <meta property="og:title" content={catadata?.metaTitle || 'Cureka'} />
//         <meta property="og:description" content={catadata?.metaDescription || 'Cureka'} />
//         <meta property="og:type" content="website" />
//         {/* <meta property="og:url" content={`https://yourdomain.com/concern/${brandSlug}`} /> */}
//         <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
//       </Head>
//       {/* <ProductList /> */}
//     </>
//   );
// }

// export async function getServerSideProps(context) {
//   const { brandSlug } = context.params;
//   // console.log("SSR Slug", brandSlug)
//   console.log("✅ brandSlug:", brandSlug);
//   // console.log("✅ apiUrls.brandProduct:", apiUrls?.brandProduct); // <- Should print a string
//   // console.log("✅ REACT_SERVER_BASE_URL:", process.env.REACT_SERVER_BASE_URL);
//   try {
//     const response = await api.get(`${apiUrls.brandsProduct}/${brandSlug}`);
//     const data = response.data;

//     // const url = `${env.REACT_SERVER_BASE_URL}/api/v1/products/brand-products/${brandSlug}`;
//     // console.log("✅ Fetching from URL:", url);
//     // const response = await axios.get(url);
//     // const data = response.data;
//     return {
//       props: {
//         brandSlug,
//         catadata: data?.catadata || {},
//       },
//     };
//   } catch (error) {
//     console.error('❌ Error fetching brand data:', error?.message);
//     return {
//       notFound: true, // shows 404
//     };
//   }
// }

// pages/brand/[brandSlug].jsx
// import Head from 'next/head';
// import api from '../../utils/api.utils';
// import { apiUrls } from '../../utils/constants/api.constants';
// export default function BrandPage({ brandSlug }) {
//   return (
//     <>
//       <Head>
//         <title>Brand: {brandSlug}</title>
//         <link rel="canonical" href={`https://yourdomain.com/brand/${brandSlug}`} />
//       </Head>

//       <main style={{ padding: 24 }}>
//         <h1>Brand slug (SSR): {brandSlug}</h1>
//       </main>
//     </>
//   );
// }

// export async function getServerSideProps(context) {
//   const { brandSlug } = context.params;
//   console.log('✅ SSR brandSlug:', brandSlug); // visible in server console
//   console.log("✅ apiUrls.concernsProduct:", apiUrls?.brandsProduct); // <- Should print a string
//   return {
//     props: { brandSlug },
//   };
// }

// pages/brand/[brandSlug].jsx
import Head from 'next/head';
import api from '../../utils/api.utils';
import { apiUrls } from '../../utils/constants/api.constants';
import { env } from "../../config/env.config";
import axios from "axios";
import ProductList from "../ProductList";
export default function BrandPage({ brandSlug, catadata }) {
  console.log(catadata, 'catadata')
  return (
    <>
      <Head>
        <title>{catadata?.metaTitle || catadata?.name || 'Cureka'}</title>
        <meta name="description" content={catadata?.metaDescription || 'Cureka'} />
        <link rel="canonical" href={`https://yourdomain.com/concern/${brandSlug}`} />
        <link rel="icon" href="/fav.png" />
        <meta property="og:title" content={catadata?.metaTitle || catadata?.name || 'Cureka'} />
        <meta property="og:description" content={catadata?.metaDescription || 'Cureka'} />
        <meta property="og:type" content="website" />
        {/* <meta property="og:url" content={`https://yourdomain.com/concern/${brandSlug}`} /> */}
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <ProductList />
    </>
  );
}

export async function getServerSideProps(context) {
  const { brandSlug } = context.params;
  // console.log('✅ SSR brandSlug:', brandSlug);
  // console.log("✅ apiUrls.srikanth:", `${env.REACT_SERVER_BASE_URL}/api/v1/products/brand-products/${brandSlug}`);
  try {
    const response = await api.get(`${apiUrls.brandProduct}/${brandSlug}`);
    const data = response.data;
    // const url = `${env.REACT_SERVER_BASE_URL}/api/v1/products/brand-products/${brandSlug}`;
    // console.log("🌍 Fetching URL:", url);
    // const response = await axios.get(url);
    // console.log("✅ API response status:", response.status);
    // console.log("✅ API response data:", JSON.stringify(data, null, 2));
    return {
      props: {
        brandSlug,
        catadata: data?.catadata || {},
      },
    };
  } catch (error) {
    console.error("❌ Error fetching brand products:", error?.message);
    return {
      props: {
        brandSlug,
        catadata: null,
      },
    };
  }
}






