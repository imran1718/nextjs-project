import React from 'react';
import Head from 'next/head';
import api from '../../utils/api.utils';
import { apiUrls } from '../../utils/constants/api.constants';
import ProductList from "../ProductList";
import { env } from "../../config/env.config";
import axios from "axios";

export default function ConcernPage({ productSlug, catadata }) {
  return (
    <>
      <Head>
        <title>{catadata?.metaTitle || 'Cureka'}</title>
        <meta name="description" content={catadata?.metaDescription || 'Concern'} />
        <link rel="canonical" href={`https://yourdomain.com/concern/${productSlug}`} />
        <link rel="icon" href="/fav.png" />
        <meta property="og:title" content={catadata?.metaTitle || 'Cureka Concern'} />
        <meta property="og:description" content={catadata?.metaDescription || 'Concern'} />
        <meta property="og:type" content="website" />
        {/* <meta property="og:url" content={`https://yourdomain.com/concern/${productSlug}`} /> */}
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <ProductList />
    </>
  );
}

export async function getServerSideProps(context) {
  const { productSlug } = context.params;
  console.log("SSR Slug", productSlug)
  console.log("✅ productSlug:", productSlug);
  console.log("✅ apiUrls.concernsProduct:", apiUrls?.concernsProduct); // <- Should print a string
  console.log("✅ REACT_SERVER_BASE_URL:", process.env.REACT_SERVER_BASE_URL);
  try {
    const response = await api.get(`${apiUrls.concernsProduct}/${productSlug}`);
    const data = response.data;
    return {
      props: {
        productSlug,
        catadata: data?.catadata || {},
      },
    };
  } catch (error) {
    console.error('❌ Error fetching concern data:', error?.message);
    return {
      notFound: true, // shows 404
    };
  }
}







