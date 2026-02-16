import Head from 'next/head';
import api from '../../utils/api.utils';
import { apiUrls } from '../../utils/constants/api.constants';
import CuratedProducts from './CuratedProducts';
export default function BrandPage({ curatedSlug }) {
    return (
        <>
            <Head>
                <title>Online Store for Skin, Hair & Nutrition Products - Cureka</title>
                <meta
                    name="description"
                    content="Cureka is one of India's leading online stores for hair, skin, nutrition products, and healthcare devices. We have a wide range of products."
                />
                <meta property="og:url" content="https://beta.cureka.com/" />
                <meta property="og:type" content="website" />
                <meta property="og:title" content="Online Store for Skin, Hair & Nutrition Products - Cureka" />
                <meta
                    property="og:description"
                    content="Cureka is one of India's leading online stores for hair, skin, nutrition products, and healthcare devices. We have a wide range of products."
                />
                <link rel="canonical" href="https://beta.cureka.com/" />
                <link rel="icon" href="/fav.png" />
                <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
                <meta name="twitter:card" content="summary_large_image" />
                <meta property="twitter:domain" content="beta.cureka.com" />
                <meta name="twitter:title" content="Cureka" />
                <meta
                    name="twitter:description"
                    content="Cureka is one of India's leading online stores for hair, skin, nutrition products, and healthcare devices. We have a wide range of products."
                />
                <meta name="twitter:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
                <meta name="google-site-verification" content="djHgsaJq6QVFahLziLd9Od49uk9jIOIYezy82TdXa7E" />
                <meta name="google-site-verification" content="459NGAuu2htZPpDYUTS1stIyl5ZDhg8TgfZ1zz3z5Pw" />

                <script async src="https://www.googletagmanager.com/gtag/js?id=G-TG8R4ZPTTZ"></script>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-TG8R4ZPTTZ', {'send_page_view': false });
          `,
                    }}
                />
            </Head>
            <CuratedProducts />
        </>
    );
}

export async function getServerSideProps(context) {
    const { curatedSlug } = context.params;
    return {
        props: { curatedSlug },
    };
}