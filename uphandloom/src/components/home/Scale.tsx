import { scale } from "@/data/company";

export default function Scale() { return <section className="scale-section">{scale.map((item) => <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</section>; }
