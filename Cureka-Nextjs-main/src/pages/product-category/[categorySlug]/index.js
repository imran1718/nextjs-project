import React from 'react';
import Head from 'next/head';
import api from '../../../utils/api.utils';
import { apiUrls } from '../../../utils/constants/api.constants';
import ProductList from "../../ProductList";
export default function CategoryPage({ categorySlug, catadata }) {
    return (
        <>
            <Head>
                <title>{catadata?.metaTitle || 'Cureka'}</title>
                <meta name="description" content={catadata?.metaDescription || 'Cureka'} />
                <link rel="canonical" href={`https://beta.cureka.com/concern/${categorySlug}`} />
                <link rel="icon" href="/fav.png" />
                <meta property="og:title" content={catadata?.metaTitle || 'Cureka'} />
                <meta property="og:description" content={catadata?.metaDescription || 'Cureka Info'} />
                <meta property="og:type" content="website" />
                {/* <meta property="og:url" content={`https://yourdomain.com/concern/${categorySlug}`} /> */}
                <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
            </Head>
            <ProductList />
        </>
    );
}

export async function getServerSideProps(context) {
    const { categorySlug } = context.params;
    console.log("SSR Slug", categorySlug)
    console.log("✅ categorySlug:", categorySlug);
    console.log("✅ apiUrls.category:", apiUrls?.category); // <- Should print a string
    console.log("✅ REACT_SERVER_BASE_URL:", process.env.REACT_SERVER_BASE_URL);
    try {
        const response = await api.get(`${apiUrls.category}/${categorySlug}`);
        const data = response.data;
        return {
            props: {
                categorySlug,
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







