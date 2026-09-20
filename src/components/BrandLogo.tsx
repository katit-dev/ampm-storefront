import logo from "@/assets/brand/paxmoly-logo.png";

export default function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={compact ? "brand-logo brand-logo--compact" : "brand-logo"}>
      <img src={logo} alt="PaxMoly" />
    </span>
  );
}
