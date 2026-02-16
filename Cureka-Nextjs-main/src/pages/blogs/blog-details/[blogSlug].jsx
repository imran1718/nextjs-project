import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useMediaQuery } from "react-responsive";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { useRouter } from "next/router";
import Head from "next/head";
import Image from "next/image";
import ScrollToTop from "../../../views/ScrollToTop";
import calendar from "../../../assets/images/calendar.svg";
import housechimney from "../../../assets/images/house-chimney.png";
import user from "../../../assets/images/user.svg";
import user_icon from "../../../assets/images/user_icon.svg";
import CarouselSlider from "../../../components/CarouselSlider";
import {
    fetchApproveBlogsCommentList,
    fetchBlogBySlug,
    fetchBlogsList,
    postComment,
} from "../../../redux/action";
import BlogsHeader from "../../../views/BlogsHeader";
import Footer from "../../../views/Footer";
import { env } from "../../../config/env.config";
import Link from "next/link";
import noimage from "../../../assets/images/noimageavailable.png";

export default function BlogDetailsPage() {

    const {
        handleSubmit,
        register,
        reset,
        formState: { errors },
    } = useForm({});

    const router = useRouter();
    const { blogSlug } = router.query; // ✅ replaces useParams()

    const [blogData, setBlogData] = useState({});
    const [relatedBlogs, setRelatedBlogs] = useState([]);
    const [concernBlogs, setConcernBlogs] = useState([]);
    const [isVisible, setIsVisible] = useState(false);
    const baseUrl = env.REACT_SERVER_BASE_URL;
    const currentUrl = `${baseUrl}${router.asPath}`;
    const isMobile = useMediaQuery({ maxWidth: 767 });
console.log(relatedBlogs,'relatedBlogs')
    useEffect(() => {
        if (blogSlug) {
            fetchBlogBySlug(blogSlug).then((blogRes) => {
                if (blogRes) setBlogData(blogRes);
            });
        }
    }, [blogSlug]);

    useEffect(() => {
        if (blogData?.category_id) {
            const query = { pageSize: 4, page: 1, category_id: blogData.category_id };
            fetchBlogsList(query).then((res) => {
                if (res) setRelatedBlogs(res?.blogs);
            });
        }
    }, [blogData?.category_id]);

    useEffect(() => {
        if (blogData?.concern_id) {
            const query = { pageSize: 4, page: 1, concern_id: blogData.concern_id };
            fetchBlogsList(query).then((res) => {
                if (res?.blogs) setConcernBlogs(res.blogs);
            });
        }
    }, [blogData?.concern_id]);

    const [listApproved, setListApproved] = useState([]);
    useEffect(() => {
        if (blogData?.id) {
            fetchApproveBlogsCommentList(blogData.id).then((res) => {
                if (res?.results?.length > 0) setListApproved(res.results);
            });
        }
    }, [blogData]);

    const onBlogComment = (e) => {
        const payload = { ...e, blogId: blogData?.id };
        postComment(payload);
        reset();
    };

    // ✅ handle window only client-side
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 200) setIsVisible(true);
            else setIsVisible(false);
        };

        if (typeof window !== "undefined") {
            window.addEventListener("scroll", handleScroll);
            return () => window.removeEventListener("scroll", handleScroll);
        }
    }, []);

    const modifiedContent = blogData?.content?.replace(
        /<a /g,
        '<a rel="noopener noreferrer" '
    );
    const modifiedContent1 = blogData?.content1?.replace(
        /<a /g,
        '<a rel="noopener noreferrer" '
    );


    return (
        <>
            <Head>
                <title>{blogData?.title}</title>
                <meta name="description" content={blogData?.description} />
                <meta name="keywords" content={blogData?.keywords} />
                <link rel="canonical" href={currentUrl} />
                <meta property="og:url" content={currentUrl} />
                <link rel="icon" href="/fav.png" />
                <meta property="og:type" content="website" />
                <meta property="og:title" content="Cureka" />
                <meta property="og:description" content={blogData?.description} />
                <meta property="og:image" content={blogData?.thumbnail_image} />
            </Head>
            <BlogsHeader />
            <div className="container">
                <div className="d-flex home-back-section pt-1">
                    <Link href="/">
                        <Image
                            className="img-fluid d-flex align-self-center"
                            src={housechimney}
                            width={16}
                            height={16}
                            alt="home-icon"
                        />
                    </Link>
                    <p className="section mb-0 ml-2">
                        <Link className="section" href="/blogs"> / Blog </Link> / <Link className="section" href={`/blogs/${blogData.url}`} >
                            {blogData.title}
                        </Link>
                    </p>
                </div>
                <div className="bottom-border"></div>

                <div className="">
                    <div className="row">
                        <div className="col-lg-9 image-space">
                            <Image src={blogData?.image || noimage} fill className="img-fluid blogDetailsImage" alt="blog_image" />

                            <div className="d-flex image-space user-space">
                                <Image
                                    src={calendar}
                                    width={20}
                                    height={20}
                                    className="img-fluid"
                                    alt="calendar"
                                />

                                <p className="blog-user align-self-center mb-0">
                                    {dayjs(blogData.blog_date).format("DD MMMM, YYYY")}
                                </p>

                                <div className="date-border"></div>

                                <Image src={user} width={20} height={20} className="img-fluid" alt="user" />

                                <p className="blog-user align-self-center mb-0">By Cureka Admin</p>
                            </div>
                            <h1 className="choose">{blogData.title}</h1>
                            <div
                                className="choose-wrapper"
                                dangerouslySetInnerHTML={{ __html: modifiedContent }}
                            ></div>
                            <div
                                className="choose-wrapper"
                                dangerouslySetInnerHTML={{ __html: modifiedContent1 }}
                            ></div>

                            <div className="comment-section">
                                <p className="comment">{listApproved?.length} Comments</p>

                                {listApproved?.length > 0 && listApproved?.map((res, i) => {
                                    return (<div className="d-flex usergaps">
                                        <Image
                                            className="img-fluid align-self-start"
                                            src={user_icon}
                                            width={26}
                                            height={22}
                                            alt="user_icon"
                                        />
                                        <div className="">
                                            <p className="user-name">{res?.user_name}</p>

                                            <p className="comment-date">{res?.approved_at}</p>

                                            <p className="comment-para">
                                                {res?.comment}
                                            </p>
                                        </div>
                                    </div>)
                                })}
                            </div>

                            <div className="reply-form">
                                <form onSubmit={handleSubmit(onBlogComment)}>
                                    <p className="comment">Leave a Reply</p>

                                    <p className="choose-para">
                                        Your email address will not be published. Required fields are marked
                                        <span className="required-star">*</span>
                                    </p>

                                    <div className="row" id="reply-form">
                                        <div className="col-lg-12">
                                            <div className="form-group">
                                                <label className="message" htmlFor="message">
                                                    Comment<span className="required-star">*</span>
                                                </label>

                                                <textarea
                                                    className="form-control"
                                                    style={{ height: "130" }}
                                                    {...register('comment', { required: 'Comment is required.' })}
                                                    name="comment"
                                                    placeholder=" Write here..."
                                                    id="comment"
                                                    cols="10"
                                                    rows="6"
                                                />


                                                {errors && errors?.comment && <small className="text-danger">{errors?.comment?.message}</small>}
                                            </div>
                                        </div>

                                        <div className="col-lg-6">
                                            <div className="form-group">
                                                <label className="firstname" htmlFor="name">
                                                    Name<span className="required-star">*</span>
                                                </label>

                                                <input
                                                    className="form-control"
                                                    id="user_name"
                                                    name="user_name"
                                                    {...register('user_name', { required: 'Name is required.' })}

                                                    placeholder="Enter your name"
                                                />
                                                {errors && errors?.user_name && <small className="text-danger">{errors?.user_name?.message}</small>}

                                            </div>
                                        </div>

                                        <div className="col-lg-6">
                                            <div className="form-group">
                                                <label className="email" htmlFor="email">
                                                    Email<span className="required-star">*</span>
                                                </label>

                                                <input
                                                    className="form-control"
                                                    id="user_email"
                                                    type='email'
                                                    name="user_email"
                                                    {...register('user_email', { required: 'Email is required.' })}

                                                    placeholder="Enter your mail address"
                                                />
                                                {errors && errors?.user_email && <small className="text-danger">{errors?.user_email?.message}</small>}

                                            </div>
                                        </div>
                                    </div>

                                    <div className="submit-top">
                                        <button type='submit' style={{ border: 'none' }}>
                                            <a className="text-decaration-none readmore">Submit Comment</a>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        <div className="col-lg-3 px-lg-0 col-space">
                            <div className="blogs">
                                <h2 className="blog-head">Related Blogs</h2>
                                {!!relatedBlogs?.length &&
                                    relatedBlogs.map((blog) => {
                                        return (

                                            <Link
                                                href={`/blogs/blog-details-page/${blog.url}`}
                                                key={blog.id}
                                                className="releate"
                                                rel="noreferrer"
                                            >
                                                <Image
                                                    className="img-fluid related-img"
                                                    src={blog?.image || noimage}
                                                    alt="blog4"
                                                    width={280}
                                                    height={130}
                                                />

                                                <div className="d-flex releate-blog">
                                                    <Image
                                                        src={calendar}
                                                        width={14}
                                                        height={14}
                                                        className="img-fluid"
                                                        alt="calendar"
                                                    />

                                                    <p className="blog-user align-self-center mb-0">
                                                        {dayjs(blog.blog_date).format("DD/MM/YYYY")}
                                                    </p>

                                                    <div className="date-border"></div>

                                                    <Image
                                                        src={user}
                                                        width={14}
                                                        height={14}
                                                        className="img-fluid"
                                                        alt="user"
                                                    />

                                                    <p className="blog-user align-self-center mb-0">Admin</p>
                                                </div>
                                                <h3 className="protein">{blog.title}</h3>
                                                <div className="bottom-border blog-bottom-space"></div>
                                            </Link>
                                        );
                                    })}
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-lg-12 px-lg-0">
                            <div className="bottom-border d-lg-block d-none"></div>

                            <h2 className="comment">You may also like</h2>
                        </div>
                    </div>

                    <div className="liked-products mb-5">
                        <div className="row">
                            <div className="col-lg-12 px-lg-0 blog-home">
                                <div id="likedproducts">
                                    {concernBlogs?.length > 1 ? (
                                        <CarouselSlider settings={{ slidesToShow: isMobile ? 2 : 3 }}>
                                            {concernBlogs.map((blog) => (
                                                <div className="item mr-3" key={blog.id}>
                                                    <Link href={`/blogs/blog-details-page/${blog.url}`} className="item mb-4">
                                                        <Image
                                                            className="img-fluid"
                                                            src={blog?.image || noimage}
                                                            width={380}
                                                            height={228}
                                                            alt="blogone"
                                                        />
                                                        <div className="d-sm-flex owl-topspace">
                                                            <div className="d-flex">
                                                                <Image
                                                                    className="img-fluid"
                                                                    src={calendar}
                                                                    width={20}
                                                                    height={20}
                                                                    alt="calendar"
                                                                />
                                                                <p className="blog-user mb-0">
                                                                    {dayjs(blog.blog_date).format("DD MMMM, YYYY")}
                                                                </p>

                                                            </div>
                                                            <div className="date-border"></div>
                                                            <div className="d-flex">
                                                                <Image
                                                                    className="img-fluid"
                                                                    src={user}
                                                                    width={20}
                                                                    height={20}
                                                                    alt="user"
                                                                />
                                                                <p className="blog-user mb-0">By Cureka Admin</p>
                                                            </div>
                                                        </div>

                                                        <h3 className="like-para">{blog.title}</h3>
                                                    </Link>
                                                </div>
                                            ))}
                                        </CarouselSlider>
                                    ) : (
                                        concernBlogs.map((blog) => (
                                            <div className="item mr-3" key={blog.id}>
                                                <Link href={`/blogs/blog-details-page/${blog.url}`} className="item mb-4">
                                                    <Image
                                                        className="img-fluid"
                                                        src={blog.thumbnail_image || noimage}
                                                        width={380}
                                                        height={228}
                                                        alt="blogone"
                                                    />
                                                    <div className="d-flex owl-topspace">
                                                        <Image
                                                            className="img-fluid"
                                                            src={calendar}
                                                            width={20}
                                                            height={20}
                                                            alt="calendar"
                                                        />
                                                        <p className="blog-user mb-0">
                                                            {dayjs(blog.blog_date).format("DD MMMM, YYYY")}
                                                        </p>
                                                        <div className="date-border"></div>
                                                        <Image
                                                            className="img-fluid"
                                                            src={user}
                                                            width={20}
                                                            height={20}
                                                            alt="user"
                                                        />
                                                        <p className="blog-user mb-0">By Cureka Admin</p>
                                                    </div>
                                                    <h3 className="like-para">{blog.title}</h3>
                                                </Link>
                                            </div>
                                        ))
                                    )}

                                </div>
                            </div>
                        </div>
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

