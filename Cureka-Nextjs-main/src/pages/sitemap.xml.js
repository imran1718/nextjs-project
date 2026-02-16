// Add this helper function at the top of your file, OUTSIDE getServerSideProps
const escapeXml = (unsafe) => {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

export const getServerSideProps = async ({ res }) => {
  const baseUrl = "https://beta.cureka.com";

  // Fetch all dynamic data
  const [categoriesRes, concernsRes, blogsRes, productsRes] = await Promise.all([
    fetch("https://backenddev.cureka.com/api/v1/categories/nested-categories").then(r => r.json()),
    fetch("https://backenddev.cureka.com/api/v1/concerns?status=Active").then(r => r.json()),
    fetch("https://backenddev.cureka.com/api/v1/blogs/blogs?page=1&limit=1000").then(r => r.json()),
    fetch("https://backenddev.cureka.com/api/v1/products/fetch-products-url").then(r => r.json()),
  ]);

  const categories = categoriesRes?.categories || [];
  const concerns = concernsRes?.data || [];
  const blogs = blogsRes?.blogs || [];
  const products = productsRes?.products || [];
  
  // -----------------------------------------
  // CATEGORY URLs (category → sub → sub-sub)
  // -----------------------------------------
  const categoryUrls = [];

  categories.forEach((cat) => {
    const categorySlug = escapeXml(cat.category_slug);

    categoryUrls.push(`
      <url>
        <loc>${baseUrl}/category/${categorySlug}</loc>
        <changefreq>weekly</changefreq>
        <priority>0.9</priority>
      </url>
    `);

    cat.sub_categories?.forEach((sub) => {
      const subSlug = escapeXml(sub.sub_category_slug);

      categoryUrls.push(`
        <url>
          <loc>${baseUrl}/product-category/${categorySlug}/${subSlug}</loc>
          <changefreq>weekly</changefreq>
          <priority>0.8</priority>
        </url>
      `);

      sub.sub_sub_categories?.forEach((subsub) => {
        const subSubSlug = escapeXml(subsub.sub_sub_category_slug);

        categoryUrls.push(`
          <url>
            <loc>${baseUrl}/product-category/${categorySlug}/${subSlug}/${subSubSlug}</loc>
            <changefreq>daily</changefreq>
            <priority>0.7</priority>
          </url>
        `);
      });
    });
  });

  // -----------------------------------------
  // CONCERN URLS
  // -----------------------------------------
  const concernUrls = concerns.map((c) => `
    <url>
      <loc>${baseUrl}/concern/${escapeXml(c.slug)}</loc>
      <changefreq>weekly</changefreq>
      <priority>0.7</priority>
    </url>
  `);

  // -----------------------------------------
  // BLOG DETAIL URLS
  // -----------------------------------------
  const blogUrls = blogs.map((b) => `
    <url>
      <loc>${baseUrl}/blogs/blog-details/${escapeXml(b.title)}</loc>
      <changefreq>daily</changefreq>
      <priority>0.6</priority>
    </url>
  `);

  // -----------------------------------------
  // PRODUCT URLS
  // -----------------------------------------
  const productsUrls = products.map((p) => `
    <url>
      <loc>${baseUrl}/shop/${escapeXml(p.category_slug)}/${escapeXml(p.sub_category_slug)}/${escapeXml(p.sub_sub_category_slug)}/${escapeXml(p.slug)}</loc>
      <changefreq>daily</changefreq>
      <priority>0.6</priority>
    </url>
  `);

  // -----------------------------------------
  // STATIC PAGES
  // -----------------------------------------
  const staticUrls = `
    <url><loc>${baseUrl}/</loc></url>
    <url><loc>${baseUrl}/home-health-care-products</loc></url>
    <url><loc>${baseUrl}/Contactus</loc></url>
    <url><loc>${baseUrl}/terms-and-conditions</loc></url>
    <url><loc>${baseUrl}/privacy-policy-2</loc></url>
  `;

  // -----------------------------------------
  // XML SITEMAP GENERATION
  // -----------------------------------------
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  
    ${staticUrls}
    ${categoryUrls.join("")}
    ${concernUrls.join("")}
    ${blogUrls.join("")}
    ${productsUrls.join("")}

  </urlset>`;

  res.setHeader("Content-Type", "text/xml");
  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default function Sitemap() {
  return null;
}


// export const getServerSideProps = async ({ res }) => {
//   const baseUrl = "https://beta.cureka.com"; // change to your live domain

//   // Fetch all dynamic data
//   const [categoriesRes, concernsRes, blogsRes, productsRes] = await Promise.all([
//     fetch("https://backenddev.cureka.com/api/v1/categories/nested-categories").then(r => r.json()),
//     fetch("https://backenddev.cureka.com/api/v1/concerns?status=Active").then(r => r.json()),
//     fetch("https://backenddev.cureka.com/api/v1/blogs/blogs?page=1&limit=1000").then(r => r.json()), // fetch large blogs list
//     fetch("http://localhost:4002/api/v1/products/fetch-products-url").then(r => r.json()),
//   ]);

//   const categories = categoriesRes?.categories || [];
//   const concerns = concernsRes?.data || [];
//   const blogs = blogsRes?.blogs || [];
//   const products = productsRes?.products || [];
//   // console.log(products,"-=-=-=-=-=-=products-=-=-==-=-=-=-");
  
//   // -----------------------------------------
//   // CATEGORY URLs (category → sub → sub-sub)
//   // -----------------------------------------
//   const categoryUrls = [];

//   categories.forEach((cat) => {
//     const categorySlug = cat.category_slug;

//     // Level 1 category
//     categoryUrls.push(`
//       <url>
//         <loc>${baseUrl}/category/${categorySlug}</loc>
//         <changefreq>weekly</changefreq>
//         <priority>0.9</priority>
//       </url>
//     `);

//     // Level 2 sub-categories
//     cat.sub_categories?.forEach((sub) => {
//       const subSlug = sub.sub_category_slug;

//       categoryUrls.push(`
//         <url>
//           <loc>${baseUrl}/product-category/${categorySlug}/${subSlug}</loc>
//           <changefreq>weekly</changefreq>
//           <priority>0.8</priority>
//         </url>
//       `);

//       // Level 3 sub-sub-categories
//       sub.sub_sub_categories?.forEach((subsub) => {
//         const subSubSlug = subsub.sub_sub_category_slug;

//         // Actual shop route
//         categoryUrls.push(`
//           <url>
//             <loc>${baseUrl}/product-category/${categorySlug}/${subSlug}/${subSubSlug}/shop</loc>
//             <changefreq>daily</changefreq>
//             <priority>0.7</priority>
//           </url>
//         `);
//       });
//     });
//   });

//   // -----------------------------------------
//   // CONCERN URLS
//   // -----------------------------------------
//   const concernUrls = concerns.map((c) => `
//     <url>
//       <loc>${baseUrl}/concern/${c.slug}</loc>
//       <changefreq>weekly</changefreq>
//       <priority>0.7</priority>
//     </url>
//   `);

//   // -----------------------------------------
//   // BLOG DETAIL URLS
//   // -----------------------------------------
//   const blogUrls = blogs.map((b) => `
//     <url>
//       <loc>${baseUrl}/blogs/blog-details/${b.title}</loc>
//       <changefreq>daily</changefreq>
//       <priority>0.6</priority>
//     </url>
//   `);

//   // -----------------------------------------
//   // BLOG DETAIL URLS
//   // -----------------------------------------
//   const productsUrls = products.map((p) => `
//     <url>
//       <loc>${baseUrl}/shop/${p.url}</loc>
//       <changefreq>daily</changefreq>
//       <priority>0.6</priority>
//     </url>
//   `);

//   // -----------------------------------------
//   // STATIC PAGES
//   // -----------------------------------------
//   const staticUrls = `
//     <url><loc>${baseUrl}/</loc></url>
//     <url><loc>${baseUrl}/home-health-care-products</loc></url>
//     <url><loc>${baseUrl}/Contactus</loc></url>
//     <url><loc>${baseUrl}/terms-and-conditions</loc></url>
//     <url><loc>${baseUrl}/privacy-policy-2</loc></url>
//   `;

//   // -----------------------------------------
//   // XML SITEMAP GENERATION
//   // -----------------------------------------
//   const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
//   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  
//     ${staticUrls}
//     ${categoryUrls.join("")}
//     ${concernUrls.join("")}
//     ${blogUrls.join("")}
//     ${productsUrls.join("")}

//   </urlset>`;

//   res.setHeader("Content-Type", "text/xml");
//   res.write(sitemap);
//   res.end();

//   return { props: {} };
// };

// export default function Sitemap() {
//   return null;
// }