import { capabilities } from "@/data/company";

export default function ServicesOverview() {
  return (
    <section id="services" className="section-shell services-section">
      <div className="section-top">
        <div className="shrink-0">
          <h2>Every team.<br /><em>One discipline.</em></h2>
        </div>
        <p className="section-copy !w-full">Dedicated specialist teams handle every stage—from design and engineering to execution and furnishing. Delivered as a single turnkey scope, all our experts align to the exact same brief, ensuring deep domain focus, seamless coordination, and flawless delivery throughout.</p>
      </div>
      <ul className="services-grid">
        {capabilities.map((item) => (
          <li key={item.number}>
            <span className="services-num">{item.number}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
