import { Link } from "react-router-dom";

export default function Brand({ to = "/" }) {
  return (
    <Link to={to} className="flex items-center gap-2 text-base font-semibold tracking-tight text-slate-900">
      <img src="/favicon.svg" alt="" className="h-6 w-6" />
      FlowBuilder
    </Link>
  );
}
