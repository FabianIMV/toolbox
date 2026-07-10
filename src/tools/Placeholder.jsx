// Panel temporal mientras cada herramienta se construye.
export default function Placeholder({ tool }) {
  return (
    <section className="wip" aria-labelledby={`wip-${tool.id}`}>
      <span className="wip__badge">en construcción</span>
      <h2 id={`wip-${tool.id}`}>{tool.name}</h2>
      <p>{tool.description}</p>
      <div className="wip__stack" aria-label="Tecnologías previstas">
        {tool.stack.map((lib) => (
          <span key={lib} className="wip__chip">
            {lib}
          </span>
        ))}
      </div>
    </section>
  )
}
