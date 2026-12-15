const MARCAS = ['ASUS', 'Lenovo', 'HP', 'Apple', 'Dell', 'MSI', 'Acer', 'ROG', 'Legion', 'ThinkPad', 'Predator', 'Victus']

export default function BrandMarquee() {
  const lista = [...MARCAS, ...MARCAS]
  return (
    <div className="marquee" aria-label="Marcas incluidas en el catálogo">
      <p className="marquee__label">Catálogo real con las marcas que buscas</p>
      <div className="marquee__track">
        {lista.map((m, i) => (
          <span key={i} aria-hidden={i >= MARCAS.length}>{m}</span>
        ))}
      </div>
    </div>
  )
}
