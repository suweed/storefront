import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { getTranslated } from '../common/getTranslated';
import { useCategories } from '../../context/CategoriesContext';
import {  XMarkIcon, MoonIcon, SunIcon, RocketLaunchIcon } from '@heroicons/react/24/outline';

function SlideMenu({ isOpen, onClose, view, setView, setCategory, onClearSearch }) {
  const menuRef = useRef();
  const { theme, toggleTheme } = useTheme();
  const { categories = [], loading = false } = useCategories() || {};
  const { language, toggleLanguage } = useLanguage();
  const menuItems = categories?.[0]?.children || [];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);
  
  return (
    <div
      className={`fixed inset-0 z-40 transition-opacity duration-300 ${
        isOpen ? 'bg-black/40' : 'pointer-events-none opacity-0'
      }`}
    >
    <div
      ref={menuRef}
      className={`fixed top-0 right-0 h-full w-64 shadow-lg transform transition-transform duration-300
          ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black'}
          ${isOpen ? '-translate-x-0' : 'translate-x-full'}
        `}
    >
      <div className="flex justify-between items-center p-4 border-b">
        <button onClick={onClose} className="text-xl font-bold">
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>
      <div className="p-4 space-y-4">
          {/* Botones acciones */}
          <div className="flex justify-end mb-4 gap-1">
            <button
              onClick={() => {
                toggleTheme();
                onClose();
              }}
              className="px-4 py-2 border rounded"
            >
              {theme === 'light' ? (
                <MoonIcon className="w-5 h-5" />
              ) : (
                <SunIcon className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={toggleLanguage}
              className="px-4 py-2 border rounded"
              title="Cambiar idioma"
            >
              {language === 'en' ? (
                <img src="https://flagicons.lipis.dev/flags/4x3/mx.svg" alt="Español" className="w-6 h-6" />
              ) : (
                <img src="https://flagicons.lipis.dev/flags/4x3/us.svg" alt="English" className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Botón de inicio */}
          <button
            onClick={() => {
              setView('home');
              onClose();
            }}
            className="w-full px-4 py-2 border rounded flex items-center"
          >
            <RocketLaunchIcon className="w-5 h-5" />
            <span className="ml-2">{getTranslated('menu_home', language)}</span>
          </button>

          {/* Título del menú */}
          <div className='mt-4 mb-4 text-lg font-semibold'>
            <h3>{getTranslated('menu_categories', language)}</h3>
          </div>

          {/* Sección de categorías */}
          <div className="space-y-2">
            {loading ? (
              <div className="px-4 py-2 text-sm text-gray-500">Cargando...</div>
            ) : (
              menuItems.map(category => (
                <button
                  key={category.uid}
                  onClick={() => {
                    if (onClearSearch) onClearSearch();
                    setView('result');
                    setCategory({ id: category.id, name: category.name });
                    onClose();
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 border rounded"
                >
                  {category.name}
                  {category.products?.total_count > 0 && (
                    <span className="text-xs text-gray-500 ml-2">
                      ({category.products.total_count})
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
    </div>
  </div>
  );
}

export default SlideMenu;
