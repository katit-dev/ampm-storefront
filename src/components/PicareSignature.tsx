import picareLogo from "@/assets/brand/picare-logo-dark.png";
import PicareLogo from "./PicareLogo";

export default function PicareSignature() {
  return (
    <span className="picare-signature">
      <span>Phân phối bởi</span>
      <PicareLogo src={picareLogo} alt="PICARE Việt Nam" />
    </span>
  );
}
