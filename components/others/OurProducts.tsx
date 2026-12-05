import Image from "next/image";
import ScrollReveal from "@/components/effects/ScrollReveal";

const products = [
  { src: "/Product-1.png", label: "2.0 kg", name: "Upright LPG Cylinder" },
  { src: "/Product-2.png", label: "2.7 kg", name: "Compact LPG Cylinder" },
  { src: "/Product-3.png", label: "5.0 kg", name: "Upright LPG Cylinder" },
  { src: "/Product-4.png", label: "2.0 kg", name: "Upright LPG Cylinder" },
  { src: "/Product-5.png", label: "2.0 kg", name: "Upright LPG Cylinder" },
  { src: "/Product-6.png", label: "2.0 kg", name: "Upright LPG Cylinder" },
  { src: "/Product-7.png", label: "2.0 kg", name: "Horizontal LPG Cylinder" },
  { src: "/Product-8.png", label: "2.0 kg", name: "Upright LPG Cylinder" },
  { src: "/Product-9.png", label: "2.0 kg", name: "Upright LPG Cylinder" },
  { src: "/Product-10.png", label: "2.0 kg", name: "LPG Storage Tank" },
  { src: "/Product-11.png", label: "2.0 kg", name: "LPG Storage Tank with Ladder" },
];

export default function OurProducts() {
  return (
    <section
      id="our-products"
      className="container py-5"
      aria-labelledby="our-products-title"
    >
    <ScrollReveal>
    <div className="text-center mx-auto" style={{maxWidth:"65ch"}}>
        <h2 id="our-products-title" className="display-6 fw-bold mb-4">
            Our <span className="products-title-gradient">LPG Products</span>
        </h2>
        <p>Explore Argon LPG’s range of cylinders and storage tanks for homes and businesses. 
            Compare capacities to find the right fit for your needs, and contact us for help choosing a
            product or checking delivery availability.</p>
    </div>
    </ScrollReveal>
    

      <ul className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3 list-unstyled mb-0">
        {products.map(({ src, name, label }) => (
          <li key={src} className="col">
            <ScrollReveal className="h-100">
            <div className="card h-100 argon-product-card">
              <div className="ratio ratio-4x3">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, (min-width: 576px) 50vw, 100vw"
                  className="object-fit-contain p-3"
                />
              </div>
              <div className="card-body text-center">
                <h1 className="card-title h4 fw-bold mb-0">{label} LPG</h1>
                <span className="mt-2">{name}</span>
              </div>
            </div>
            </ScrollReveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
