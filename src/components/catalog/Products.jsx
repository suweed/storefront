import { useEffect, useState, useCallback, useRef } from 'react';
import { useLoading } from '../../context/LoadingContext';
import { fetchProducts } from '../../graphql/catalog/fetchProducts';
import BtnAddToCart from '../cart/BtnAddToCart';
import ConfigurableProductOptions from '../cart/ConfigurableProductOptions';
import { useConfigurables } from '../../context/ConfigurablesContext';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

function Products({
    products: externalProducts,
    fetcher,
    categoryId,
    search,
    setView,
    setSelectedProduct,
    setBackView
}) {
    const [products, setProducts] = useState([]);
    const [page, setPage] = useState(1);
    const { loading, setLoading } = useLoading();
    const [hasMore, setHasMore] = useState(true);
    const observer = useRef();
    const { setConfigurables } = useConfigurables();
    const [firstLoad, setFirstLoad] = useState(true);
    const [configurableSelections, setConfigurableSelections] = useState({});
     const handleOptionChange = (sku, opts) => {
        setConfigurableSelections(prev => ({
            ...prev,
            [sku]: opts
        }));
    };
    const { language } = useLanguage();
    
     useEffect(() => {
        setProducts([]);
        setPage(1);
        setHasMore(true);
        setFirstLoad(true);
        setConfigurableSelections({});
    }, [categoryId, search]);
    
    const sentinelRef = useCallback(node => {
        if (loading || !hasMore || firstLoad) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !loading) {
                setPage(prevPage => prevPage + 1);
            }
        });

        if (node) {
            observer.current.observe(node);
        }
    }, [loading, hasMore, firstLoad]);

    useEffect(() => {
        setLoading(true);
        if (externalProducts) {
            setProducts(externalProducts);
            const configurables = externalProducts.filter(p => p.type_id === 'configurable');
            setConfigurables(prev => {
                const all = [...prev, ...configurables];
                return all.filter((v, i, arr) => arr.findIndex(x => x.sku === v.sku) === i);
            });
            setHasMore(false);
            setLoading(false);
            if (firstLoad) setFirstLoad(false);
            return;
        }

        let args = [];
        if (fetcher === undefined) {
            args = [page];
        } else if (search) {
            args = [search, page];
        } else {
            args = [categoryId, page];
        }

        const fetchFn = fetcher || fetchProducts;

        fetchFn(...args)
        .then(data => {
            setProducts(prevProducts => {
                if (page === 1) return data.items;
                return [...prevProducts, ...data.items];
            });
            const configurables = data.items.filter(p => p.type_id === 'configurable');
            setConfigurables(prev => {
                const all = [...prev, ...configurables];
                return all.filter((v, i, arr) => arr.findIndex(x => x.sku === v.sku) === i);
            });
            setHasMore(page < data.page_info.total_pages);
            setLoading(false);
            if (firstLoad) setFirstLoad(false);
        })
        .catch(error => {
            console.error('❌ Error al obtener productos:', error);
            setLoading(false);
        });
    }, [externalProducts, page, categoryId, search]);

    return (
        <div className="catalog-container">
            <div
                className="grid-catalog-container grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 px-3"
            >
                {products.map((product) => {
                    const isConfigurable = product.type_id === 'configurable';
                    const selectedOptions = configurableSelections[product.sku] || {};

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
                            key={product.id}
                            className="content-product-item bg-white p-4 rounded text-black flex flex-col border-gray-300 border-1"
                        >
                            <div
                                className="mb-3 cursor-pointer"
                                onClick={() => {
                                    setSelectedProduct(product.sku);
                                    setBackView();
                                    setView('productDetail');
                                }}
                            >
                                <img
                                    src={product.image?.url}
                                    alt={product.name}
                                    className="w-full aspect-square object-cover rounded"
                                />
                            </div>
                            <div className="flex flex-col flex-grow">
                                <h3
                                    className="font-semibold text-sm mb-2 cursor-pointer"
                                    onClick={() => {
                                        setSelectedProduct(product.sku);
                                        setBackView();
                                        setView('productDetail');
                                    }}
                                >
                                    {product.name}
                                </h3>
                                <div className="mb-2">
                                    {priceBlock}
                                    <span className="ml-2 text-gray-600">{currency}</span>
                                </div>
                                {hasDiscount && (
                                    <div className="mb-2 text-green-700 font-semibold">
                                        ¡{getTranslated('save_money', language)} ${ (price - specialPrice).toFixed(2) }!
                                    </div>
                                )}
                                {isConfigurable ? (
                                    <>
                                        <ConfigurableProductOptions
                                            product={product}
                                            inline={true}
                                            selectedOptions={selectedOptions}
                                            setSelectedOptions={opts => handleOptionChange(product.sku, opts)}
                                        />
                                        <BtnAddToCart
                                            sku={product.sku}
                                            product={product}
                                            selectedOptions={selectedOptions}
                                            quantity={1}
                                            onAddedToCart={() => setConfigurableSelections(prev => ({
                                                ...prev,
                                                [product.sku]: {}
                                            }))}
                                        />
                                    </>
                                ) : (
                                    <BtnAddToCart sku={product.sku} />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div ref={sentinelRef} style={{ height: 1 }} />

            {loading && (
                <div className="text-center py-4">
                    <div className="animate-pulse">{getTranslated('loading_more_products', language)}</div>
                </div>
            )}

            {!hasMore && !loading && (
                <div className="text-center py-4 text-gray-500">
                    {getTranslated('no_more_products', language)}
                </div>
            )}
        </div>
    );
}

export default Products;