import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <img src="/images/mp-mark.png" alt="" className="h-20 w-auto opacity-90" width={97} height={80} />
      <h1 className="h-display mt-6 text-4xl text-brand-navy sm:text-5xl">Page not found</h1>
      <p className="mt-3 max-w-md text-slate-600">That page doesn&rsquo;t exist — but your phone repair, print job and coffee are all one click away.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-blue">Home</Link>
        <Link href="/book/" className="btn-primary">Book a repair</Link>
      </div>
    </section>
  );
}
