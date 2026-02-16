'use client';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

// Import fetchPolicy directly from actions
import { fetchPolicy } from '@/redux/action';

// Components (dynamically imported to avoid SSR issues)
const Breadcrumbs = dynamic(() => import('@/components/Breadcrumbs'), { ssr: false });
const Header = dynamic(() => import('@/views/Header'), { ssr: false });
const Footer = dynamic(() => import('@/views/Footer'), { ssr: false });
const ScrollToTop = dynamic(() => import('@/views/ScrollToTop'), { ssr: false });

const PrivacyPolicyPage = ({
  policyName = 'Privacy Policy', // Default fallback
  policySlug = 'privacy_policy', // Default fallback
}) => {
  const policy = useSelector((state) => state.admin?.policy);
  const dispatch = useDispatch();
  const [isVisible, setIsVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ensure client-side only
  useEffect(() => {
    setMounted(true);
  }, []);

  // Scroll handler
  const handleScroll = () => {
    setIsVisible(window.scrollY > 150);
  };

  // Attach scroll listener only after mount
  useEffect(() => {
    if (mounted) {
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [mounted]);

  // Fetch policy when slug changes
  useEffect(() => {
    if (policySlug && mounted) {
      dispatch(fetchPolicy(policySlug));
      console.log("Policy from API:", policySlug);
    }
  }, [dispatch, policySlug, mounted]);

  // Don't render until mounted (avoid SSR mismatch)
  if (!mounted) return null;

  return (
    <>
      <Head>
        <title>{`${policyName} - Cureka`}</title>
        <meta name="description" content={`${policyName} - Cureka Healthcare`} />
        <link rel="icon" href="/fav.png" />
      </Head>

      <Header />

      <div className="container-fluid px-0">
        <Breadcrumbs title={policyName} />
        <div className="bottom-border"></div>
        <div className="container">
          <h2 className="privacy-heading mb-4">
            {/* {policyName} */}
            {policy?.policy_name || policyName}
          </h2>
          <div className="row">
            <div
              dangerouslySetInnerHTML={{ __html: policy?.policy_content || '' }}
              className="col-lg-12"
            />
          </div>
        </div>
      </div>

      <Footer />
      <ScrollToTop isVisible={isVisible} />
    </>
  );
};

export default PrivacyPolicyPage;