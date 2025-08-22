import SliderHero from './catalog/SliderHero';
import Products from './catalog/Products';

function Home({ setView, setSelectedProduct, setBackView }) {
  return (
    <>
      <SliderHero />
      <div className='pt-20'>
        <Products
          setView={setView}
          setSelectedProduct={setSelectedProduct}
          setBackView={setBackView}
        />
      </div>
    </>
  );
}

export default Home;
