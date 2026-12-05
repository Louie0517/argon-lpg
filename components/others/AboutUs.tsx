import Link from "next/link";

export default function AboutUs() {
    return (
        <section id="about"
        className="container py-5"
        aria-labelledby="about-us">
            <div className="text-center mx-auto" style={{maxWidth: "65ch"}}>
                <h1 className="display-6 fw-bold text-center mb-4">About <span className="about-us-title ">Argon LPG Inc.</span></h1>
                <p>Argon LPG Inc. helps households and businesses order LPG cylinders for delivery. 
                    Browse our products, compare cylinder sizes and prices, and choose the option that suits your needs. 
                    Once you’ve placed an order, you can check its status online.
                    Need help choosing a cylinder or checking whether we deliver to your area? Contact us and we’ll
                    help you before you place your order.
                </p>
            </div>
        </section>
    )
}