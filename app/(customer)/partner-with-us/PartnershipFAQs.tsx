"use client";

import { useEffect } from "react";
import styles from "./PartnerWithUs.module.css";

const questions = [
  {
    id: "1",
    question: "What information should I prepare?",
    answer: "Prepare your full name, email address, city or municipality, and preferred partnership type. You can also share your business name, phone number, and a short overview of your goals; these details are optional.",
  },
  {
    id: "2",
    question: "Can I inquire before opening a business?",
    answer: "Yes. Share your planned city or municipality, the partnership type you are interested in, and a short description of your plans. You can leave the optional business name field blank if you have not chosen one. An inquiry is a starting point for discussion and does not guarantee approval or a partnership.",
  },
];

export default function PartnershipFAQs() {
  useEffect(() => {
    void import("bootstrap/js/dist/collapse");
  }, []);

  return (
    <section className={`mt-4 ${styles.faq}`} aria-labelledby="partnership-faq-title">
      <h2 id="partnership-faq-title" className="h5 fw-bold mb-3">Before you apply</h2>
      <div className="accordion" id="partnership-faqs">
        {questions.map(({ id, question, answer }) => (
          <div key={id} className="accordion-item">
            <h3 className="accordion-header" id={`partnership-faq-heading-${id}`}>
              <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target={`#partnership-faq-answer-${id}`} aria-expanded="false" aria-controls={`partnership-faq-answer-${id}`}>
                {question}
              </button>
            </h3>
            <div id={`partnership-faq-answer-${id}`} className="accordion-collapse collapse" aria-labelledby={`partnership-faq-heading-${id}`} data-bs-parent="#partnership-faqs">
              <div className="accordion-body">{answer}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}