import { useCmsContent, useRestartLocalFlashSale } from "@/hooks/data/useCmsContent";
export default function LocalFlashSaleControls() {
  const restart = useRestartLocalFlashSale();
  const { data } = useCmsContent("home");
  if (!restart) return null;
  return <div className="container-wide flash-demo-controls">
    <div><strong>Demo Flash Sale</strong><p>Phiên thử 5 phút · Giá minh họa, không phải giá bán chính thức.</p></div>
    <button type="button" className="button button--outline" onClick={restart}>
      {data?.content.isDemo ? "Chạy lại demo 5 phút" : "Chạy demo Flash Sale 5 phút"}
    </button>
  </div>;
}
