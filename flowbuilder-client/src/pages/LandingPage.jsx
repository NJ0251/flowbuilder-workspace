import { Link } from "react-router-dom";
import Brand from "../components/Brand";

const FEATURES = [
  {
    title: "Place things where you want them",
    text: "Drag headings, paragraphs and buttons on a 1000 × 1500 canvas that snaps to a 10px grid.",
  },
  {
    title: "Link pages together",
    text: "Add pages like /about, then point any element at them or at an outside address.",
  },
  {
    title: "Take the code with you",
    text: "Read the HTML as you design, then download every page as a ZIP that opens in any browser.",
  },
];

const PRIMARY = "rounded-md bg-blue-700 font-medium text-white hover:bg-blue-800";

export default function LandingPage() {
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Brand />
          <nav className="flex items-center gap-2 text-sm">
            {isLoggedIn ? (
              <Link to="/dashboard" className={`${PRIMARY} px-3 py-1.5`}>Open dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="rounded-md px-3 py-1.5 font-medium text-slate-600 hover:text-slate-900">Log in</Link>
                <Link to="/login" state={{ signUp: true }} className={`${PRIMARY} px-3 py-1.5`}>Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
              Design a website by hand. Keep the HTML.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600">
              FlowBuilder is a visual editor for small multi-page sites. Lay out your pages, link them up and export plain HTML files.
            </p>
            <Link
              to={isLoggedIn ? "/dashboard" : "/login"}
              state={isLoggedIn ? undefined : { signUp: true }}
              className={`${PRIMARY} mt-8 inline-block px-5 py-2.5 text-base`}
            >
              Start building
            </Link>
          </div>

          <div aria-hidden="true" className="overflow-hidden rounded-lg border border-slate-300 bg-white">
            <div className="stage-grid bg-slate-100 px-6 pt-6 sm:px-10">
              <div className="relative h-52 border border-b-0 border-slate-300 bg-white">
                <p className="absolute top-8 left-8 p-1 text-2xl font-bold outline-2 outline-blue-600">Field Notes</p>
                <p className="absolute top-24 left-8 p-1 text-sm text-slate-600">Sketches from a month of walking.</p>
                <p className="absolute top-36 left-8 rounded bg-slate-800 px-3 py-1.5 text-sm text-white">Read more</p>
              </div>
            </div>
            <pre className="overflow-hidden border-t border-slate-300 bg-white px-6 py-4 font-mono text-xs leading-6 text-slate-500">
              <span className="bg-blue-50 text-blue-800">{"<h1>Field Notes</h1>"}</span>
              {"\n<p>Sketches from a month of walking.</p>\n<a href=\"notes.html\">Read more</a>"}
            </pre>
          </div>
        </section>

        <section className="grid gap-8 border-t border-slate-200 py-12 md:grid-cols-3">
          {FEATURES.map(({ title, text }) => (
            <div key={title}>
              <h2 className="text-base font-semibold tracking-tight">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
