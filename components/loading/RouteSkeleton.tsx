import type { ReactNode } from "react";
import PageSkeleton, { Block, CatalogGrid, Lines } from "./PageSkeleton";
import styles from "./PageSkeleton.module.css";
import legal from "../legal/LegalPage.module.css";

type Layout = "home" | "catalog" | "cart" | "register" | "profile" | "contact" | "partner" | "faq" | "policy" | "tracking" | "orders" | "admin" | "admin-products";

export default function RouteSkeleton({ label, layout, sections = 8 }: { label: string; layout: Layout; sections?: number }) {
  return (
    <div role="status">
      <span className="visually-hidden">{label}</span>
      <div aria-hidden="true" className={`placeholder-glow ${styles.skeleton}`}>
        <Outline layout={layout} sections={sections} />
      </div>
    </div>
  );
}

function Title() {
  return <Block width="min(20rem, 75%)" height={36} />;
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="bg-white border rounded-3 p-3 p-md-4">{children}</div>;
}

function Field({ height = 40 }: { height?: number }) {
  return <div className="d-grid gap-2"><Block width="6rem" /><Block height={height} /></div>;
}

function Outline({ layout, sections }: { layout: Layout; sections: number }) {
  switch (layout) {
    case "profile":
    case "register":
      return <div className="row g-0 min-vh-100">
        <div className={`d-none d-lg-block col-lg-6 ${styles.art}`} />
        <div className={`col-lg-6 d-grid align-items-center p-4 ${styles.account}`}>
          <div className="w-100 mx-auto d-grid gap-3" style={{ maxWidth: "30rem" }}>
            <Title />
            {Array.from({ length: layout === "profile" ? 4 : 3 }, (_, i) => <Field key={i} />)}
            {layout === "register" && <><Lines /><Block width="10rem" /></>}
            <Block height={42} />
            {layout === "register" && <><Block width="55%" /><div className="row g-2">{[0,1].map(i => <div className="col-md-6" key={i}><Block height={40} /></div>)}</div></>}
          </div>
        </div>
      </div>;
    case "admin":
    case "admin-products":
      return <div className="container py-3">
        <div className="d-flex align-items-center justify-content-between gap-3 border-bottom pb-3"><Block width="9rem" height={40} /><Block width="30%" /><Block width="18%" height={26} /></div>
        <div className="d-flex align-items-center justify-content-between py-4"><Title />{layout === "admin-products" && <Block width="8rem" height={36} />}</div>
        {layout === "admin-products" && <div className="row g-3">
          <div className="col-lg-7"><Panel><div className="row g-2 mb-3"><div className="col-sm-8"><Block height={36} /></div><div className="col-sm-4"><Block height={36} /></div></div><Table /></Panel></div>
          <div className="col-lg-5"><Panel><Block width="45%" height={22} /><hr /><Lines /></Panel></div>
        </div>}
      </div>;
    case "home":
      return <><div className={`${styles.banner} ${styles.clearance}`}><div className="container d-grid gap-3"><Title /><Lines /><div className="d-flex gap-3"><Block width="8rem" height={42} /><Block width="8rem" height={42} /></div></div></div>
        <div className="container">
          <div className="argon-feature-strip bg-white border rounded-4 p-3">{[0,1,2,3].map(i => <div className="d-flex gap-2 align-items-center" key={i}><Block width="2rem" height={30} /><Lines /></div>)}</div>
          <div className="d-flex justify-content-center py-4"><Title /></div><CatalogGrid home />
          <div className="py-5 mx-auto" style={{maxWidth:"65ch"}}><Title /><Lines /></div>
          <div className="row g-4">{[0,1].map(i => <div className="col-lg-6" key={i}><Title /><Lines /></div>)}</div>
          <div className="py-5"><Title /><Block height={340} /></div>
        </div></>;
    case "contact":
    case "partner":
      return <><Hero illustrated /><div className="container my-4">
        <div className="row g-3">{[0,1,2].map(i => <div className="col-md-4" key={i}><Panel><Block height={150} /><div className="mt-3"><Lines /></div></Panel></div>)}</div>
        {layout === "partner" && <div className="mt-4"><Panel><Title /><div className="row g-3 mt-2">{[0,1,2].map(i => <div className="col-lg-4 d-flex gap-3" key={i}><Block width="2.5rem" height={40} /><Lines /></div>)}</div></Panel></div>}
        <div className="row g-4 mt-1"><div className="col-lg-4"><Panel><Title />{[0,1,2].map(i => <div className="my-3" key={i}><Lines /></div>)}<Block width="75%" height={40} /></Panel></div>
          <div className="col-lg-8"><Panel><Title /><div className="row g-3 mt-1">{["col-md-6","col-md-6","col-12","col-md-6","col-md-6", ...(layout === "partner" ? ["col-12"] : [])].map((col,i) => <div className={col} key={i}><Field /></div>)}<div className="col-12"><Field height={100} /></div><div className="col-12"><Block width="9rem" height={40} /></div></div></Panel></div>
        </div></div></>;
    case "policy":
      return <div className={legal.page}><Hero /><div className={`container ${legal.content}`}>
        <div className={legal.shortcuts}>{[0,1,2].map(i => <div key={i} className={legal.shortcut}><Block width="2rem" height={32} /><Lines /></div>)}</div>
        <div className={`bg-white border rounded-3 p-4 p-md-5 ${legal.article}`}>{Array.from({length: sections}, (_,i) => <div key={i} className={legal.section}><div className="d-flex gap-3 mb-3"><Block width="2rem" height={28} /><Block width="40%" height={24} /></div><Lines /></div>)}</div>
      </div></div>;
    case "catalog":
      return <><Hero /><div className="container py-4"><CatalogGrid /></div></>;
    case "faq":
      return <div className={`faqs-page ${styles.clearance}`}><div className="accordion p-4 py-5"><Title /><Lines />
        {[0,1,2,3].map(i => <div key={i} className="accordion-item"><div className="d-flex align-items-center justify-content-between p-3"><Block width="45%" height={22} /><Block width="1rem" height={16} /></div>{i === 0 && <div className="accordion-body"><div className="row g-4">{Array.from({length:10}, (_,j) => <div className="col-md-6" key={j}><Block width="65%" height={18} /><Lines /></div>)}</div></div>}</div>)}
      </div></div>;
    case "cart":
      return <div className={`container ${styles.clearance}`}><div className="d-flex flex-wrap justify-content-between align-items-center gap-3 py-4"><div><Title /><Lines /></div><Block width="min(100%, 19rem)" height={32} /></div><PageSkeleton kind="cart" /></div>;
    case "orders":
      return <div className={`container ${styles.clearance}`}><Title /><Table /></div>;
    case "tracking":
      return <div className="container py-5 d-grid gap-3"><Title /><Block width="min(28rem, 85%)" /><Block width="7rem" height={38} /></div>;
  }
}

function Hero({ illustrated = false }: { illustrated?: boolean }) {
  return <div className={`${legal.hero} ${styles.clearance}`}><div className={`container ${legal.heroContent}`}>
    <div className="row g-3 align-items-center"><div className="col-md-7 d-grid gap-3"><Title /><Lines /></div>{illustrated && <div className="col-md-5"><Block height={180} /></div>}</div>
  </div></div>;
}

function Table() {
  return <div className="overflow-hidden">{[0,1,2,3].map(i => <div className={styles.tableRow} key={i}>
    <div className="d-flex align-items-center gap-2">{i > 0 && <Block width="2.5rem" height={40} />}<Lines /></div>
    {[0,1,2,3,4].map(j => <Block key={j} height={i === 0 ? 12 : 18} />)}
  </div>)}</div>;
}
