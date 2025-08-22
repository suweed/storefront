import { useLoading } from '../../context/LoadingContext';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';

export default function LoadingOverlay() {
  const { loading } = useLoading();
  const { language } = useLanguage();

  if (!loading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{
      background: 'rgba(0,0,0,0.4)'
    }}>
      <div className="bg-white dark:bg-gray-800 p-6 rounded shadow text-lg font-bold">
        {getTranslated('loading', language)}
      </div>
    </div>
  );
}