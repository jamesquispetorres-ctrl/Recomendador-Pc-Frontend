export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <a href="#" className="brand">
            <img src="/assets/panda_logo.webp" alt="" width="32" height="32" />
            <span>Laptop<b>AI</b></span>
          </a>
          <p className="muted">Recomendador inteligente de laptops y PCs con inteligencia artificial.</p>
        </div>
        <div className="footer__cols">
          <div>
            <strong>Explora</strong>
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#perfiles">Perfiles de uso</a>
          </div>
        </div>
      </div>
      <div className="container footer__legal">
        <span>Precios referenciales de Mercado Libre Perú. US$ calculado a S/ 3.75. No afiliado a ninguna tienda.</span>
        <span>Fotos de PCs: <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a></span>
      </div>
    </footer>
  )
}
