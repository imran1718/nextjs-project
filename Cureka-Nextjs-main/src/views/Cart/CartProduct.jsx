import { faAngleDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { forwardRef, useRef, useState,useEffect } from "react";
import Dropdown from "react-bootstrap/Dropdown";
import noproduct from "../../assets/images/noimageavailable.png";
import trash from "../../assets/images/trash.svg";
import { moveToCart } from "../../redux/action";
import Image from "next/image";
import { generateCartUrl } from "../../utils/constants/common.constants";
import Link from 'next/link';


const CartProduct = ({ product, onQuantityChange, onRemoveFromCart }) => {
  const inputRef = useRef()
  const [productQuantity, setProductQuantity] = useState(product?.qty || 1)
  const [showUpdate, setShowUpdate] = useState(false)

    useEffect(() => {
    setProductQuantity(product?.qty || 1);
  }, [product?.qty]);
  console.log("hii",productQuantity)

  const handleProductQuantity = (quantity) => {
    setProductQuantity(quantity)
    if (quantity) {
      onQuantityChange(quantity)
      setShowUpdate(false)
    }
    else {
      setShowUpdate(true)
    }
  }
  // let product_front_image
  // if (product?.product_images) {
  //   product_front_image = product?.product_images[0] || product?.product_images[0].image
  // } else {
  //   product_front_image = noproduct
  // }
  let product_front_image;
  if (product?.product_images?.length > 0) {
    product_front_image = product.product_images[0]?.url;
  } else {
    product_front_image = noproduct;
  }

  const onRemoveFromCartFun = (e) => {
    onRemoveFromCart(e)
  }
  const moveTOWishListFun = (product) => {
    moveToCart(product.id,product.product_id).then(() => {
      window.location.reload();
    });
  };
  return (
    <div>


      <div className="product-card">
  {/* Main Product Info and Image Section: Stacks on mobile, side-by-side on large screens */}
  <div className="d-flex flex-column flex-lg-row justify-content-between pb-3 align-items-lg-start align-items-center">
    <Link href={generateCartUrl(product)} className="text-decoration-none text-dark d-flex flex-column flex-sm-row">
      <div className="d-flex flex-column flex-sm-row align-items-center">
        {/* Product Image Card */}
        <div className="card align-self-center me-sm-3 mb-2 mb-sm-0">
          {product && (
            <Image
              className="img-fluid mx-auto"
              src={product?.product_images?.[0]?.image || noproduct}
              width={73}
              height={80}
              alt={product?.product_name || "No product name"}
            />
          )}
        </div>

        {/* Product Details (Name and Pricing) */}
        <div className="product-details text-center text-sm-start">
          <h2 className="heading fs-6 fw-bold mb-1">{product.product_name}</h2>

          <div className="d-flex flex-column align-items-center align-items-sm-start">
            <p className="mrp-price mb-0 text-muted text-decoration-line-through">
              MRP ₹ {product.mrp}
            </p>
            <p className="price mb-0 fs-5 fw-bold">
              ₹ {Number(product.final_price).toFixed(2)}
            </p>
            {product.discount_percent > 0 ? (
              <p className="mrp-off mb-1  fw-bold">
                {Number(product.discount_percent).toFixed(2)} % Off
              </p>
            ) : (
              <p className="mrp-off mb-1  fw-bold">
                ₹ {Number(product.discount_amount).toFixed(2)} Off
              </p>
            )}
            <p className="subtotal mb-0 fw-semibold">
              Subtotal: ₹ {(Number(product.final_price) * Number(product.qty || 1)).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </Link>

    {/* Delete Button (Trash Icon) - Moves to the end on large screens */}
    <div
      className="trash cursor-pointer d-flex align-items-center mt-3 mt-lg-0 text-danger"
      onClick={() => onRemoveFromCartFun(product)}
      style={{cursor:"pointer"}}
    >
      <Image className="img-fluid me-1" src={trash} width={20} height={20} alt="trash" />
      Remove
    </div>
  </div>

  {/* --- */}

  {/* Wishlist and Quantity Section */}
  <div className="d-flex justify-content-between align-items-center quantity pt-2 pb-3">
    {/* Move to Wishlist */}
    <div
      className="cursor-pointer fw-semibold"
      style={{color: "#e75524",cursor:"pointer"}}
      onClick={() => moveTOWishListFun(product)}
    >
      <a>Move to wishlist</a>
    </div>

    {/* Quantity Dropdown */}
    {/* <Dropdown>
      <Dropdown.Toggle
        as={forwardRef(({ onClick, children }, ref) => (
          <div ref={ref} onClick={onClick} id="accordion" className="cursor-pointer">
            <h2 className="sort-by d-flex align-items-center mb-0" style={{ padding: 0 }}>
              <button
                type="button"
                className="btn btn-sm p-0 d-flex align-items-center fw-semibold text-dark"
              >
                {children}
                <FontAwesomeIcon
                  icon={faAngleDown}
                  className="ms-1"
                  size="sm"
                  style={{ color: "#1b1c1d" }}
                />
              </button>
            </h2>
          </div>
        ))}
        id="custom-dropdown-button"
      >
        {`Quantity: ${product?.qty || 1}`}
      </Dropdown.Toggle>
      <Dropdown.Menu
        style={{
          maxHeight: "300px",
          overflowY: "scroll",
        }}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(
          (quantity) => {
            return (
              <Dropdown.Item
                key={quantity}
                active={quantity == productQuantity}
                onClick={() => handleProductQuantity(quantity)}
              >
                {quantity}
              </Dropdown.Item>
            );
          }
        )}
      </Dropdown.Menu>
    </Dropdown> */}
    <div className="d-flex justify-content-between quantity">
        {/* <div className="d-flex align-self-center pl-4" onClick={() => moveTOWishListFun(product)}>
          <a>Move to wishlist</a>
        </div> */}
        <Dropdown className=" ml-sm-0 ml-3">
          <Dropdown.Toggle
            // eslint-disable-next-line react/display-name
            as={forwardRef(({ onClick, children }, ref) => (
              <div ref={ref} onClick={onClick} id="accordion" className="cursor-pointer">
                <h2 className="sort-by align-items-center d-flex" style={{ padding: 0 }}>
                  <button
                    type="button"
                    data-toggle="collapse"
                    data-target="#sort-section"
                    aria-expanded="true"
                    aria-controls="sort-section"
                    className="btn"
                  >
                    {children}
                  </button>
                  <FontAwesomeIcon
                    icon={faAngleDown}
                    className="mr-2"
                    size="lg"
                    style={{ color: "#1b1c1d" }}
                  />
                </h2>
              </div>
            ))}
            id="custom-dropdown-button"
          >
            {`Quantity: ${product?.qty || 1}`}
          </Dropdown.Toggle>
          <Dropdown.Menu style={{
            maxHeight: "300px",
            overflowY: "scroll"
          }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((quantity) => {
              return (
                <Dropdown.Item key={quantity}  active={quantity == productQuantity} onClick={() => handleProductQuantity(quantity)}>
                  {quantity}
                </Dropdown.Item>
              );
            })}
          </Dropdown.Menu>
        </Dropdown>
      </div>
  </div>

  <div className="bottom-border border-bottom mt-3"></div>
</div>
    </div>
    
  );
};

export default CartProduct;
