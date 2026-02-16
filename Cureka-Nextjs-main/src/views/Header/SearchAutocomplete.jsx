"use client";
import { useCombobox } from "downshift";
import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import homeSearch from "../../assets/images/homesearch.png";
import noimageavailable from "../../assets/images/noimageavailable.png";
import { generateUrl } from "../../utils/constants/common.constants";
import { useMediaQuery } from "react-responsive";

const preprocessName = (name) => {
  if (!name) return "";
  return name
    .toString()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
};

export default function SearchAutocomplete({
  searchTerm = "",
  onInputChange,
  onSearchClicked,
  items = [],
  value = "",
  onChange,
}) {
  const router = useRouter();
  const isMobile = useMediaQuery({ maxWidth: 767 });

  const processedItems = useMemo(() => {
    if (!items.length) return [];
    const [brands, categories, subcategories, subsubcategories, products, concerns] = items[0] || [];
    return [
      ...brands.map((i) => ({ ...i, type: "brand" })),
      ...categories.map((i) => ({ ...i, type: "category" })),
      ...concerns.map((i) => ({ ...i, type: "concern" })),
      ...subcategories.map((i) => ({ ...i, type: "subcategory" })),
      ...subsubcategories.map((i) => ({ ...i, type: "subsubcategory" })),
      ...products.map((i) => ({ ...i, type: "product" })),
    ];
  }, [items]);

  const getItemUrl = (item) => {
    switch (item.type) {
      case "product":
        return generateUrl(item);
      case "brand":
        return `/product-brands/${preprocessName(item.name)}`;
      case "category":
        return `/product-category/${preprocessName(item.name)}`;
      case "concern":
        return `/concern/${preprocessName(item.slug || item.name)}`;
      case "subcategory":
        return `/product-category/${item.category?.slug}/${preprocessName(item.name)}`;
      case "subsubcategory":
        return `/product-category/${item.category?.slug}/${item.subcategory?.slug}/${preprocessName(item.name)}`;
      default:
        return `/search?query=${encodeURIComponent(item.name)}`;
    }
  };

  const {
    isOpen,
    getMenuProps,
    getInputProps,
    getItemProps,
    highlightedIndex,
    reset,
  } = useCombobox({
    items: processedItems,
    inputValue: searchTerm || value,
    itemToString: (item) => (item ? item.name || item.vendor_article_name || "" : ""),
    onInputValueChange: ({ inputValue }) => {
      onInputChange?.({ target: { value: inputValue } });
      onChange?.({ target: { value: inputValue } });
    },
    onSelectedItemChange: ({ selectedItem }) => {
      if (!selectedItem) return;
      const url = getItemUrl(selectedItem);
      router.push(url);
      reset(); // ✅ clears search box text
    },
  });

  return (
 <div
      style={{
        position: "relative",
        width: isMobile ? "100%" : "500px",
        margin: "0 auto",
      }}
    >      <div
        className="d-flex align-items-center"
        style={{
          position: "relative",
          width: "90%",
          margin: "0 auto",
        }}
      >
        <input
          {...getInputProps({
            placeholder: "Search for medicines",
            className: "form-control shadow-none",
            style: {
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "10px 40px 10px 14px",
              width: "100%",
              fontSize: "15px",
              outline: "none",
              boxShadow: "none",
            },
          })}
        />
        <Image
          onClick={onSearchClicked}
          src={homeSearch}
          width={20}
          height={20}
          alt="search"
          style={{
            position: "absolute",
            right: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            cursor: "pointer",
          }}
        />
      </div>

      {isOpen && processedItems.length > 0 && (
        <div
          {...getMenuProps()}
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            width: "100%",
            background: "#fff",
            border: "1px solid #ddd",
            borderRadius: "8px",
            marginTop: "4px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            zIndex: 1000,
            maxHeight: "400px",
            overflowY: "auto",
          }}
        >
          {processedItems.map((item, index) => (
            <Link
              key={index}
              {...getItemProps({ item, index })}
              href={getItemUrl(item)}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px",
                textDecoration: "none",
                color: "#000",
                backgroundColor: highlightedIndex === index ? "#f5f5f5" : "#fff",
                borderBottom: "1px solid #f0f0f0",
              }}
            >
              {item.type === "product" && (
                <Image
                  src={item.product_images?.[0]?.image || noimageavailable}
                  alt={item.name}
                  width={45}
                  height={45}
                  style={{
                    borderRadius: "6px",
                    objectFit: "contain",
                    marginRight: "12px",
                  }}
                />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "14px", fontWeight: 500 }}>
                  {item.vendor_article_name || item.name}
                </div>
                {item.type === "product" && item.final_price && (
                  <div style={{ fontSize: "13px", color: "#555" }}>
                    ₹{item.final_price}
                    {item.mrp && item.mrp !== item.final_price && (
                      <span
                        style={{
                          textDecoration: "line-through",
                          color: "#888",
                          fontSize: "12px",
                          marginLeft: "5px",
                        }}
                      >
                        ₹{item.mrp}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
