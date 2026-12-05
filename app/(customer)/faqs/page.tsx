"use client";

import { useEffect } from "react";
import Footer from "@/components/footer/Footer";


export default function FAQS(){
    useEffect(() => {
        void import("bootstrap/js/dist/collapse");
    }, []);
    return(
        <main className="faqs-page"> 
        <div className="accordion p-4 py-5 mb-2" id="faqs">
            <h1 className="faq-title">
                Frequently <span className="faqs-gradients">Asked Questions</span>
            </h1>
            <p className="text-secondary faq-subtitle">Stuck on something? We&apos;re here to help with all your questions and answers in one place.</p>
            <div className="accordion-item">
                <h2 className="accordion-header" id="faq-heading-1">
                    <button
                        className="accordion-button gap-2"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#faq-answer-1"
                        aria-expanded="true"
                        aria-controls="faq-answer-1"
                    >   
                    <i
                        className="bi bi-info-circle text-primary flex-shrink-0"
                        aria-hidden="true"
                    /><span>About Argon LPG</span>
                    </button>
                </h2>
               <div
                id="faq-answer-1"
                className="accordion-collapse collapse show"
                aria-labelledby="faq-heading-1"
                data-bs-parent="#faqs"
                >
                <div className="accordion-body">
                    <div className="row g-4">
                    <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">1. What is Argon LPG?</h3>
                        <p className="mb-0">
                        Argon LPG helps households and businesses explore LPG products
                        and find information about ordering and delivery.
                        </p>
                    </div>

                    <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">2. How can I order from Argon LPG?</h3>
                        <p className="mb-0">
                        How can I order from Argon LPG?
                        Browse our products, choose your preferred cylinder, and contact us to confirm availability
                        and ordering details.
                        </p>
                    </div>

                     <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">3. How do I check delivery availability?</h3>
                        <p className="mb-0">
                        Contact us with your delivery address so we can confirm whether your location is covered.
                        </p>
                    </div>

                     <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">4. Where can I find an Argon LPG branch?</h3>
                        <p className="mb-0">
                        Where can I find an Argon LPG branch?
                        </p>
                    </div>

                     <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">5. How can I contact Argon LPG?</h3>
                        <p className="mb-0">
                            Visit our Contact Us page or use the email address 
                            and phone numbers listed at the bottom of our website.
                        </p>
                    </div>

                     <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">6. What does LPG stand for?</h3>
                        <p className="mb-0">
                            LPG stands for Liquefied Petroleum Gas. It is commonly used as fuel
                            for cooking and heating
                        </p>
                    </div>

                     <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">7. Which LPG cylinder size should I choose?</h3>
                        <p className="mb-0">
                           Your choice depends on your appliance, available space, and fuel usage. 
                           Contact us for help checking suitable options.
                        </p>
                    </div>

                    <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">8. What is the difference between a refill and a new cylinder?</h3>
                        <p className="mb-0">
                            A refill replenishes the gas supply for an existing cylinder. A new-cylinder purchase includes the container.
                            Confirm what is included before ordering.
                        </p>
                    </div>

                     <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">9. Can I use any regulator with an LPG cylinder?</h3>
                        <p className="mb-0">
                            Regulators and connections must match the cylinder and appliance requirements. 
                            Confirm compatibility with your supplier before use.
                        </p>
                    </div>

                     <div className="col-12 col-md-6">
                        <h3 className="h6 fw-bold">10. How do I check LPG prices and product availability?</h3>
                        <p className="mb-0">
                            Browse our product listings and contact us to confirm the current price, 
                            available sizes, and any delivery charges before ordering.
                        </p>
                    </div>

                     

                    </div>
                </div>
                </div>
            </div>
            
            <div className="accordion-item">
                <h2 className="accordion-header" id="faq-heading-2">
                    <button
                        className="accordion-button collapsed gap-2"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#faq-answer-2"
                        aria-expanded="false"
                        aria-controls="faq-answer-2"
                    >   <i
                        className="bi bi-box-seam text-primary flex-shrink-0"
                        aria-hidden="true"
                    />
                        <span>LPG Products & Sizes</span>
                    </button>
                </h2>
                    <div
                        id="faq-answer-2"
                        className="accordion-collapse collapse"
                        aria-labelledby="faq-heading-2"
                        data-bs-parent="#faqs"
                        >
                        <div className="accordion-body">
                        <div className="row g-4">
                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">1. What does the kilogram label on a cylinder mean?</h3>
                            <p className="mb-0">
                            It indicates the weight of LPG inside the cylinder, excluding the empty container.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">2. Which LPG cylinder size should I choose?</h3>
                            <p className="mb-0">
                                Consider your appliance requirements, cooking frequency, and installation space. 
                                Contact us to confirm a suitable option.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">3. How long will an LPG cylinder last?</h3>
                            <p className="mb-0">
                                It depends on the amount of gas, your appliance&apos;s consumption, 
                                and how often you use it.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">4. Are all LPG cylinders the same dimensions?</h3>
                            <p className="mb-0">
                                No. Height and width vary by capacity and manufacturer. 
                                Confirm the product measurements before purchasing.
                            </p>
                        </div>
                      </div>
                    </div>
                </div>
            </div>

            <div className="accordion-item">
                <h2 className="accordion-header" id="faq-heading-3">
                    <button
                        className="accordion-button collapsed gap-2"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#faq-answer-3"
                        aria-expanded="false"
                        aria-controls="faq-answer-3"
                    >   <i
                        className="bi bi-truck text-primary flex-shrink-0"
                        aria-hidden="true"
                    />
                        <span>Ordering & Delivery</span>
                    </button>
                </h2>
                    <div
                        id="faq-answer-3"
                        className="accordion-collapse collapse"
                        aria-labelledby="faq-heading-3"
                        data-bs-parent="#faqs"
                        >
                        <div className="accordion-body">
                        <div className="row g-4">
                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">1. What information should I prepare before ordering?</h3>
                            <p className="mb-0">
                                Prepare your preferred product, quantity, complete delivery address, and contact number.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">2. How can I confirm the total cost?</h3>
                            <p className="mb-0">
                                Ask for the product price and any delivery charges before confirming your order.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">3. Can I request a preferred delivery time?</h3>
                            <p className="mb-0">
                                Contact us with your preferred schedule. Availability must be confirmed before making arrangements.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">4. Can I change my order or delivery address?</h3>
                            <p className="mb-0">
                               Contact us as soon as possible. Changes depend on whether your order has already been prepared or dispatched.
                            </p>
                        </div>
                      </div>
                    </div>
                </div>
            </div>



            <div className="accordion-item">
                <h2 className="accordion-header" id="faq-heading-2">
                    <button
                        className="accordion-button collapsed gap-2"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#faq-answer-4"
                        aria-expanded="false"
                        aria-controls="faq-answer-4"
                    >   <i
                        className="bi bi-arrow-repeat text-primary flex-shrink-0"
                        aria-hidden="true"
                    />
                        <span>Refills & Cylinder Compatibility</span>
                    </button>
                </h2>
                    <div
                        id="faq-answer-4"
                        className="accordion-collapse collapse"
                        aria-labelledby="faq-heading-4"
                        data-bs-parent="#faqs"
                        >
                        <div className="accordion-body">
                        <div className="row g-4">
                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">1. What is the difference between a refill and a new-cylinder purchase?</h3>
                            <p className="mb-0">
                            A refill provides gas for an existing cylinder, while a new-cylinder purchase includes the container. Confirm what is included before ordering.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">2. Can I exchange a cylinder from another brand?</h3>
                            <p className="mb-0">
                                Contact us with the cylinder&apos;s brand and size so we can confirm whether it is accepted.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">3. Can I use my existing regulator with a replacement cylinder?</h3>
                            <p className="mb-0">
                                The regulator must match the cylinder connection and appliance requirements. Ask your supplier to confirm compatibility before use.
                            </p>
                        </div>

                        <div className="col-12 col-md-6">
                            <h3 className="h6 fw-bold">4. What should I check when receiving a cylinder?</h3>
                            <p className="mb-0">
                                Ask the delivery staff to confirm the product, capacity, seal, and condition. Report visible damage or concerns before accepting it.
                            </p>
                        </div>
                      </div>
                    </div>
                </div>
            </div>
        </div>
        <Footer/>
    </main>
    )
    
}