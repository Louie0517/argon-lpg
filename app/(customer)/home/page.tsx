"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type Carousel from "bootstrap/js/dist/carousel";

import ScrollReveal from "@/components/effects/ScrollReveal";
import AboutUs from "@/components/others/AboutUs";
import OurProducts from "@/components/others/OurProducts";
import WhyArgon from "@/components/others/WhyArgon";
import OurStory from "@/components/others/OurStory";
import BranchFinder from "@/components/map/BranchFinder";
import Footer from "@/components/footer/Footer";

const slides = ["/landing-01.jpg", "/landing-02.jpg"];
const carouselId = "home-carousel";

const information =  [
            { icon: "bi-shield-check", title: "Safety First", text: "Safety matters with every cylinder." },
            { icon: "bi-truck", title: "LPG Delivery", text: "Order cylinders for delivery." },
            { icon: "bi-tag", title: "Clear Pricing", text: "Compare prices before you order." },
            { icon: "bi-headset", title: "Customer Support", text: "Get help with orders and deliveries." },
        ]

export default function HomePage() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselApi = useRef<Carousel | null>(null);

  useEffect(() => {
    const element = carouselRef.current;
    if (!element) return;

    let cancelled = false;
    let carousel: Carousel | undefined;

    void import("bootstrap/js/dist/carousel").then(({ default: Carousel }) => {
      if (!cancelled) {
        carousel = Carousel.getOrCreateInstance(element, {
          interval: 10000,
          pause: false,
        });
        carouselApi.current = carousel;
        carousel.cycle();
      }
    });

    return () => {
      cancelled = true;
      carouselApi.current = null;
      carousel?.pause();
      carousel?.dispose();
    };
  }, []);

  return (
    <main className="home-page">
      <div
        ref={carouselRef}
        id={carouselId}
        className="carousel slide position-relative"
        role="region"
        aria-label="Argon LPG banners"
      >
        <div className="carousel-indicators">
          {slides.map((src, index) => (
            <button
              key={src}
              data-bs-slide-to={index}
              onClick={() => carouselApi.current?.to(index)}
              className={index === 0 ? "active" : undefined}
              aria-current={index === 0 ? "true" : undefined}
              aria-label={`Slide ${index + 1}`}
            />
          ))}
        </div>

        <div className="carousel-inner">
          {slides.map((src, index) => (
            <div
              key={src}
              className={index === 0 ? "carousel-item active" : "carousel-item"}
            >
              <Image
                src={src}
                alt=""
                width={1774}
                height={887}
                sizes="100vw"
                className="home-banner-image d-block w-100 h-auto"
              />
              {index === 0 && (
                <header className="home-banner-overlay text-white">
                  <h1 className="home-banner-title fw-bold mb-2">
                    Order LPG for delivery
                  </h1>
                  <p className="mb-3">
                    <span className="home-banner-description">
                      Browse Argon LPG products, compare cylinder sizes, and choose
                      what you need for delivery. Already placed an order? Check
                      its status anytime.
                    </span>
                  </p>
                  <div className="d-flex flex-wrap justify-content-center justify-content-sm-start gap-3 mt-0 mt-lg-4">
                    <Link href="/products" className="btn browse-btn">
                      Browse Products ➜
                    </Link>
                    <Link href="/track-orders" className="btn btn-light">
                     Track Order  <span className="d-inline-block" style={{ transform: "rotate(-45deg)" }}>➜</span>
                    </Link>
                  </div>
                </header>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="carousel-control-prev"
          onClick={() => carouselApi.current?.prev()}
        >
          <span className="carousel-control-prev-icon" aria-hidden="true" />
          <span className="visually-hidden">Previous</span>
        </button>
        <button
          type="button"
          className="carousel-control-next"
          onClick={() => carouselApi.current?.next()}
        >
          <span className="carousel-control-next-icon" aria-hidden="true" />
          <span className="visually-hidden">Next</span>
        </button>
      </div>

      <section className="container argon-feature-section mb-4" aria-label="Why order from Argon LPG">
        <ul className="argon-feature-strip list-unstyled bg-white border rounded-4 shadow-sm m-0">
            {information.map(({ icon, title, text }) => (
            <li key={title} className="d-flex align-items-center gap-2 px-3 py-2">
                <i className={`bi ${icon} text-primary fs-4 flex-shrink-0`} aria-hidden="true" />
                <div>
                <strong className="d-block small">{title}</strong>
                <span className="d-block small text-secondary">{text}</span>
                </div>
            </li>
            ))}
        </ul>
    </section>
    <OurProducts/>
    <ScrollReveal><AboutUs/></ScrollReveal>
    <div className="row px-5 p-0">
      <div className="col-12 col-lg-6">
        <div className="container">
          <div className="card-body">
            <ScrollReveal><WhyArgon/></ScrollReveal>
          </div>
        </div>
      </div>
      <div className="col-12 col-lg-6">
        <div className="container">
          <div className="card-body">
            <ScrollReveal><OurStory/></ScrollReveal>
          </div>
        </div>
      </div>
    </div>
    <BranchFinder/>
    <Footer/>
    </main>
  );
}
