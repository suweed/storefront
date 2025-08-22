<a name="readme-top"></a>

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]
[![LinkedIn][linkedin-shield]][linkedin-url]

<br />
<div align="center">
    <a href="https://github.com/suweed/storefront">
        <img src="public/images/avatar.png" alt="Logo" width="80" height="80">
    </a>
    <h3 align="center">Storefront - E-commerce React + Magento 2</h3>
    <p align="center">
        Frontend moderno para tiendas Magento 2, desarrollado en React, con integración GraphQL, gestión de usuario, carrito, pedidos y checkout.
        <br />
        <a href="https://github.com/suweed/storefront"><strong>Explora la documentación »</strong></a>
        <br />
        <br />
        <a href="https://github.com/suweed/storefront">Ver Demo</a>
        ·
        <a href="https://github.com/suweed/storefront/issues">Reportar Bug</a>
        ·
        <a href="https://github.com/suweed/storefront/issues">Solicitar Feature</a>
    </p>
</div>

<details>
  <summary>Tabla de Contenidos</summary>
  <ol>
    <li>
      <a href="#about-the-project">Sobre el Proyecto</a>
      <ul>
        <li><a href="#built-with">Tecnologías</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Comenzando</a>
      <ul>
        <li><a href="#prerequisites">Requisitos</a></li>
        <li><a href="#installation">Instalación</a></li>
      </ul>
    </li>
    <li><a href="#license">Licencia</a></li>
    <li><a href="#contact">Contacto</a></li>
  </ol>
</details>

## Sobre el Proyecto

[![Storefront Screenshot][product-screenshot]](https://github.com/suweed/storefront)

**Storefront** es un frontend para tiendas Magento 2, construido con React y GraphQL. Permite navegación por categorías, búsqueda de productos, gestión de carrito, checkout, perfil de usuario, historial de pedidos y administración de direcciones.

**Características principales:**
- Catálogo de productos y búsqueda avanzada.
- Carrito persistente y gestión de productos.
- Checkout con integración de métodos de pago y envío.
- Perfil de usuario, historial de pedidos y administración de direcciones.
- Autenticación y manejo de sesión.
- Notificaciones y alertas personalizadas.
- Multilenguaje (i18n).
- Integración con Magento 2 vía GraphQL.

<p align="right">(<a href="#readme-top">volver al principio</a>)</p>

### Tecnologías

* [![React][React.js]][React-url]
* [![Javascript][Javascript]][Javascript-url]
* [![Magento][Magento]][Magento-url]

<p align="right">(<a href="#readme-top">volver al principio</a>)</p>

## Comenzando

Proyecto basado en React, usando npm para instalar dependencias y conectar con una instancia de Magento 2 vía GraphQL.

### Requisitos

* node >= 18
  - https://nodejs.org/es
* npm
  - https://www.npmjs.com/
* Magento 2 con GraphQL habilitado

## Dependencias principales

El proyecto utiliza las siguientes librerías y frameworks:

- **React** (v18+)
- **Vite** (para desarrollo y build)
- **SweetAlert2** (alertas y modales)
- **Axios** (peticiones HTTP)
- **react-data-table-component** (tablas y paginación)
- **TailwindCSS** (estilos utilitarios)
- **Heroicons** (iconos SVG)
- **react-i18next** (internacionalización)
- **classnames** (manejo de clases CSS)
- **@heroicons/react** (iconos)
- **Otros:**  
  - Context API de React para gestión de estado global  
  - Hooks personalizados  
  - Integración con GraphQL de Magento 2

Para ver todas las dependencias, revisa el archivo `package.json`.

### Instalación

1. Clona el repositorio
   ```sh
   git clone https://github.com/suweed/storefront.git
   ```

2. Instala las dependencias
    ```sh
    npm install
    ```

3. Configura la URL de tu backend Magento 2 en el archivo vite.config.js, en la sección server.proxy:
    ```sh
    server: {
        proxy: {
            '/graphql': {
            target: 'http://magento2.local', // Cambia esto por la URL de tu backend Magento
            changeOrigin: true,
            secure: false,
            },
        },
    }
    ```

4. Inicia el proyecto
    ```sh
    npm start
    ```

<p align="right">(<a href="#readme-top">volver al principio</a>)</p>

<!-- LICENSE -->
## License

Distribuido bajo la licencia MIT. Consulte `LICENCIA.txt` para obtener más información.

<p align="right">(<a href="#readme-top">volver al principio</a>)</p>

<!-- CONTACT -->
## Contact

Jesús Cardozo - [@dRsUgAr1221](https://twitter.com/dRsUgAr1221) - gsuskr2o@gmail.com

Project Link: [https://github.com/suweed/storefront](https://github.com/suweed/storefront)

<p align="right">(<a href="#readme-top">volver al principio</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[contributors-shield]: https://img.shields.io/github/contributors/suweed/configurator.svg?style=for-the-badge
[contributors-url]: https://github.com/suweed/portafolio/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/suweed/configurator.svg?style=for-the-badge
[forks-url]: https://github.com/suweed/portafolio/network/members
[stars-shield]: https://img.shields.io/github/stars/suweed/configurator.svg?style=for-the-badge
[stars-url]: https://github.com/suweed/portafolio/stargazers
[license-shield]: https://img.shields.io/github/license/suweed/configurator.svg?style=for-the-badge
[license-url]: https://github.com/suweed/portafolio/blob/main/LICENSE.txt
[issues-shield]: https://img.shields.io/github/issues/suweed/configurator.svg?style=for-the-badge
[issues-url]: https://github.com/suweed/portafolio/issues
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555
[linkedin-url]: https://linkedin.com/in/gsuskr2o
[product-screenshot]: public/images/screen.gif
[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://reactjs.org/
[Javascript]: https://img.shields.io/badge/javascript-20232A?style=for-the-badge&logo=javascript
[Javascript-url]: https://lenguajejs.com/javascript/
[Magento-url]: https://business.adobe.com/mx/products/commerce.html
[Magento]: https://img.shields.io/badge/magento-2.4-20232A?style=for-the-badge&logo=magento