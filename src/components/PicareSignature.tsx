import picareLogo from "@/assets/brand/picare-logo-dark.png";

export default function PicareSignature() {
  return (
    <span className="picare-signature">
      <span>Phân phối bởi</span>
      <span className="picare-signature__mark picare-signature__mark--ampm">
        <img src={picareLogo} alt="PICARE Việt Nam" width="1254" height="1254" />
      </span>
    </span>
  );
}
