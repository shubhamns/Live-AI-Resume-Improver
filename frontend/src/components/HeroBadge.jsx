import logoMark from "../assets/logo-mark.svg";

function HeroBadge() {
  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">
      <img src={logoMark} alt="Resume improver mark" className="h-7 w-7" />
      <p className="text-sm uppercase tracking-[0.35em] text-cyan-100/70">Live AI Resume Improver</p>
    </div>
  );
}

export default HeroBadge;

