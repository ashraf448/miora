import logo from "../../assets/images/miora.webp";
import heroBg from "../../assets/images/hero-bg.webp";

const Logo = ({ className }) => <img src={logo} alt="" className={`w-auto brightness-0 invert ${className}`} />;

// 1: centred logo + tagline on the brand gradient
const Brand = (
  <span aria-hidden="true" className="absolute inset-x-0 top-[14%] flex flex-col items-center gap-3 text-white sm:top-[16%]">
    <Logo className="h-16 sm:h-28" />
    <span className="text-sm font-medium opacity-80 sm:text-xl">مساحة هادئة، وخطوة حقيقية</span>
  </span>
);

// 2: concentric rings radiating from the logo
const Rings = (
  <span aria-hidden="true" className="absolute inset-0">
    {[28, 46, 64, 82].map((s, i) => (
      <span
        key={s}
        className="absolute start-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 rtl:translate-x-1/2"
        style={{ width: `${s}%`, opacity: 1 - i * 0.2 }}
      />
    ))}
    <Logo className="absolute inset-x-0 top-[14%] mx-auto h-14 sm:h-24" />
  </span>
);

// 3: real photo behind a brand-coloured veil
const Photo = (
  <span aria-hidden="true" className="absolute inset-0">
    <img src={heroBg} alt="" className="h-full w-full object-cover opacity-35 mix-blend-luminosity" />
    <span className="absolute inset-0 bg-linear-to-t from-(--color-sidebar)/90 via-(--color-primary)/50 to-transparent" />
    <Logo className="absolute inset-x-0 top-[16%] mx-auto h-14 sm:h-24" />
  </span>
);

export const COVERS = { 1: Brand, 2: Rings, 3: Photo };

// 4: pure CSS/SVG light cover. Sized in container units, so it stays sharp and proportional at any size.
export function LightCover() {
  return (
  <span aria-hidden="true" className="absolute inset-0 overflow-hidden bg-(--color-background) [container-type:inline-size]">
    <span className="absolute -start-[8%] -top-[20%] h-[60%] w-[30%] rounded-full bg-[#ece6fb] blur-[6cqw]" />
    <span className="absolute -end-[6%] -top-[10%] h-[50%] w-[28%] rounded-full bg-[#dfe8fb] blur-[6cqw]" />
    <span className="absolute -start-[6%] -bottom-[25%] h-[60%] w-[30%] rounded-full bg-[#e4f4ee] blur-[6cqw]" />
    <span className="absolute -end-[8%] -bottom-[20%] h-[55%] w-[30%] rounded-full bg-[#e6e8fb] blur-[6cqw]" />
    <span className="absolute inset-x-0 top-[22%] flex flex-col items-center gap-[2cqw]">
      <span
        className="block aspect-square w-[19cqw] bg-[#0b3a8c] [mask:url(/miora.svg)_center/contain_no-repeat]"
      />
      <span className="text-[3cqw] font-medium text-(--color-primary)">مساحة هادئة، وخطوة حقيقية.</span>
    </span>
  </span>
);
}
