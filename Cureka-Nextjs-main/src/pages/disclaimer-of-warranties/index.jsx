import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Breadcrumbs from "../../components/Breadcrumbs";
import { fetchPolicy } from "../../redux/action";
import Footer from "../../views/Footer";
import Header from "../../views/Header";
import ScrollToTop from '../../views/ScrollToTop';
import Head from "next/head";
import { useRouter } from "next/router";
import { env } from "../../config/env.config";

export default function TermsAndConditions() {
    const { policy } = useSelector((state) => state.admin);
    const dispatch = useDispatch();
    const [isVisible, setIsVisible] = useState(false);
    const policySlug = "disclaimer-of-warranties";
    const router = useRouter();
    const baseUrl = env.REACT_SERVER_BASE_URL;
    const currentUrl = `${baseUrl}${router.asPath}`;
    const handleScroll = () => {
        if (window.scrollY > 150) {
            setIsVisible(true);
        } else {
            setIsVisible(false);
        }
    };

    useEffect(() => {
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (policySlug) {
            dispatch(fetchPolicy(policySlug));
        }
    }, [dispatch, policySlug]);

    return (
        <>
            <Head>
                <title>Disclaimer of Warranties - Cureka - Online Health Care Products Shop</title>
                <meta name="description" content={`Disclaimer of Warranties - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts`} />
                <meta name="keywords" content="about us, company, team, information" />
                <link rel="canonical" href={currentUrl} />
                <meta property="og:url" content={currentUrl} />
                <link rel="icon" href="/fav.png" />
                <meta property="og:type" content="website" />
                <meta property="og:title" content="Cureka" />
                <meta property="og:description" content={`Disclaimer of Warranties -  Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts`} />
                <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
            </Head>
            <h1 style={{ display: 'none' }}>Disclaimer of Warranties</h1>
            <Header />
            <div className="container-fluid px-0">
                <Breadcrumbs title="Disclaimer of Warranties" />
                <div className="bottom-border"></div>
                <div className="container">
                    <h2 className="privacy-heading mb-4">Disclaimer of Warranties</h2>

                    <div className="row">
                        <div
                            dangerouslySetInnerHTML={{ __html: policy.policy_content }}
                            className="col-lg-12"
                        ></div>
                    </div>
                </div>
            </div>
            <Footer />

            <div className="">
                <ScrollToTop isVisible={isVisible} />
            </div>
        </>
    );
}
