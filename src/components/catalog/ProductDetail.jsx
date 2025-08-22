import { useState, useEffect } from 'react';
import BtnAddToCart from '../cart/BtnAddToCart';
import { fetchProductById } from '../../graphql/catalog/fetchProductById';
import ConfigurableProductOptions from '../cart/ConfigurableProductOptions';
import ProductGallery from './ProductGallery';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

export default function ProductDetail({ productId, setView, backView }) {
    const [product, setProduct] = useState(null);
    const [selectedOptions, setSelectedOptions] = useState({});
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const { language } = useLanguage();

    useEffect(() => {
        setLoading(true);
        fetchProductById(productId)
            .then(setProduct)
            .finally(() => setLoading(false));
    }, [productId]);

    if (loading) return <div className="p-6">{getTranslated("loading_product", language)}</div>;
    if (!product) return <div className="p-6">{getTranslated("product_not_found", language)}</div>;

    const isConfigurable = product.type_id === 'configurable';
    const price = product.price_range?.minimum_price?.regular_price?.value;
    const specialPrice = product.price_range?.minimum_price?.final_price?.value;
    const currency = product.price_range?.minimum_price?.regular_price?.currency || '';
    const hasDiscount = specialPrice && price && specialPrice < price;

    let priceBlock = null;
    if (specialPrice && price && specialPrice < price) {
        priceBlock = (
            <>
                <span className="text-lg font-bold text-red-600">${specialPrice}</span>
                <span className="text-sm line-through text-gray-500 ml-2">${price}</span>
            </>
        );
    } else if (specialPrice) {
        priceBlock = (
            <span className="text-lg font-bold">${specialPrice}</span>
        );
    } else if (price) {
        priceBlock = (
            <span className="text-lg font-bold">${price}</span>
        );
    }

    return (
        <div
            className="max-w-3xl mx-auto mt-10 rounded shadow p-6"
            style={{
                backgroundColor: 'var(--bg-color)',
                color: 'var(--text-color)',
                borderRight: '1px solid var(--border-color)'
            }}
        >
            <div className="flex flex-col md:flex-row gap-8 mt-10">
                <div className="flex-1 flex items-center justify-center">
                    <ProductGallery
                        media_gallery={product.media_gallery}
                        mainImage={product.image}
                    />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
                        <div className="mb-2">
                            {priceBlock}
                            <span className="ml-2 text-gray-600">{currency}</span>
                        </div>
                        {hasDiscount && (
                            <div className="mb-2 text-green-700 font-semibold">
                                ¡{getTranslated('save_money', language)} ${ (price - specialPrice).toFixed(2) }!
                            </div>
                        )}
                        {isConfigurable && (
                            <div className="mb-4">
                                <ConfigurableProductOptions
                                    product={product}
                                    inline={true}
                                    selectedOptions={selectedOptions}
                                    setSelectedOptions={setSelectedOptions}
                                    quantity={quantity}
                                    setQuantity={setQuantity}
                                />
                            </div>
                        )}
                        <div className="mt-2">
                            <BtnAddToCart
                                sku={product.sku}
                                product={product}
                                selectedOptions={selectedOptions}
                                quantity={quantity}
                                onAddedToCart={() => setSelectedOptions({})}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div
                className="mt-8"
                style={{
                    color: 'var(--text-color)',
                }}
            >
                <h2 className="text-lg font-bold mb-2">{getTranslated('description', language)}</h2>
                <div>
                    {product.description?.html ? <div dangerouslySetInnerHTML={{ __html: product.description.html }} /> : product.description}
                </div>
            </div>
            <div className="mt-6">
                <button
                    className="mt-4 text-blue-600 underline"
                    onClick={() => setView(backView)}
                >
                    {getTranslated('back', language)}
                </button>
            </div>
        </div>
    );
}