import Products from './Products';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

function ResultPage({
    categoryId,
    categoryName,
    search,
    fetcher,
    setView,
    setSelectedProduct,
    setBackView
}) {
  const { language } = useLanguage();
  const title = search
    ? `${getTranslated('results_for', language)}: "${search}"`
    : categoryName || 'Resultados';

  return (
    <div className="pt-25 px-2 min-h-screen">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className='pt-10'>
        <Products
          fetcher={fetcher}
          categoryId={categoryId}
          search={search}
          setView={setView}
          setSelectedProduct={setSelectedProduct}
          setBackView={setBackView}
        />
      </div>
    </div>
  );
}

export default ResultPage;