import React from 'react';
import Head from 'next/head';
import api from '../../../../utils/api.utils';
import { apiUrls } from '../../../../utils/constants/api.constants';
import ProductList from "./ProductList";
export default function CategoryPage({ subCategorySlug, catadata }) {
    console.log(catadata,'subCategorySlug')
    return (
        <>
            <Head>
                <title>{catadata?.name || catadata?.metaTitle || 'Cureka'}</title>
                <meta name="description" content={catadata?.metaDescription || 'Cureka'} />
                <link rel="canonical" href={`https://yourdomain.com/concern/${subCategorySlug}`} />
                <link rel="icon" href="/fav.png" />
                <meta property="og:title" content={catadata?.name || catadata?.metaTitle || 'Cureka'} />
                <meta property="og:description" content={catadata?.metaDescription || 'Cureka Info'} />
                <meta property="og:type" content="website" />
                {/* <meta property="og:url" content={`https://yourdomain.com/concern/${subCategorySlug}`} /> */}
                <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
            </Head>
            <ProductList />
        </>
    );
}

export async function getServerSideProps(context) {
    const { subCategorySlug } = context.params;
    try {
        const response = await api.get(`${apiUrls.subCategory}/${subCategorySlug}`);
        const data = response.data;
        return {
            props: {
                subCategorySlug,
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







