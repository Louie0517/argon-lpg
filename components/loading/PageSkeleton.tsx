import styles from "./PageSkeleton.module.css";

export function Block({ width = "100%", height = 14 }: { width?: string; height?: number }) {
  return <span className="placeholder d-block rounded" style={{ width, height, maxWidth: "100%" }} />;
}

export function Lines() {
  return <div className="d-grid gap-2 flex-grow-1 py-1"><Block width="88%" /><Block width="66%" /></div>;
}

export function CatalogGrid({ home = false }: { home?: boolean }) {
  return <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
    {Array.from({ length: home ? 11 : 8 }, (_, i) => <div className="col" key={i}>
      <div className="card overflow-hidden h-100"><div className="ratio ratio-4x3 bg-primary-subtle">
        {!home && <div className="p-3"><Block width="3.5rem" height={22} /></div>}
      </div><div className="card-body d-grid gap-2"><Block width="72%" height={20} /><Lines />
        {!home && <><Block width="32%" height={24} /><Block height={40} /></>}
      </div></div>
    </div>)}
  </div>;
}

function CartRows() {
  return <>{[0,1].map(i => <div className="border-top d-flex flex-wrap gap-3 align-items-center py-3" key={i}>
    <Block width="4rem" height={66} /><Lines /><Block width="4.5rem" height={32} /><Block width="3rem" />
  </div>)}</>;
}

export default function PageSkeleton({ label = "Loading page…", kind = "page" }: {
  label?: string; kind?: "page" | "catalog" | "cart" | "table";
}) {
  return <div role="status"><span className="visually-hidden">{label}</span>
    <div className={`placeholder-glow ${styles.skeleton}`} aria-hidden="true">
      {kind === "catalog" && <CatalogGrid />}
      {kind === "table" && <CartRows />}
      {kind === "cart" && <div className="row g-4 align-items-start">
        <div className="col-lg-7"><div className="border rounded-3 p-3"><Block width="8rem" height={22} /><CartRows /><Block width="10rem" height={36} /></div></div>
        <div className="col-lg-5"><div className="border rounded-3 p-3 d-grid gap-3"><Block width="9rem" height={22} />
          {[0,1,2].map(i => <div className="d-flex justify-content-between" key={i}><Block width="40%" /><Block width="20%" /></div>)}
          <Block height={44} /><Block width="80%" /></div></div>
      </div>}
      {kind === "page" && <><Block width="40%" height={32} /><Lines /><Block height={100} /></>}
    </div>
  </div>;
}
