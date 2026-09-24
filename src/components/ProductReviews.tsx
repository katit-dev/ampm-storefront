import { useState, type FormEvent } from "react";
import { FiStar } from "react-icons/fi";
import type { Product } from "@/types/Product";

type SampleReview = { id: number; rating: number; title: string; comment: string };
type LocalReview = SampleReview & { name: string };

function readLocalReviews(productId: string): LocalReview[] {
  try {
    const saved = JSON.parse(localStorage.getItem(`paxmoly-reviews-${productId}`) || "[]");
    return Array.isArray(saved)
      ? saved.filter((review): review is LocalReview =>
          typeof review?.id === "number" &&
          Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5 &&
          typeof review.name === "string" && typeof review.comment === "string")
      : [];
  } catch {
    return [];
  }
}

const SERUM_SAMPLES: SampleReview[] = [
  { id: 1, rating: 5, title: "Cảm giác dùng nhẹ", comment: "Kết cấu mỏng và dễ tán. Mình thích cách bảng thành phần được trình bày rõ ràng để chọn đúng sản phẩm." },
  { id: 2, rating: 4, title: "Dễ thêm vào chu trình", comment: "Dùng sau bước làm sạch khá tiện, không mất nhiều thời gian. Mình sẽ theo dõi thêm trong vài tuần tới." },
  { id: 3, rating: 5, title: "Thiết kế gọn gàng", comment: "Chai nhỏ, dễ cất trên bàn trang điểm. Phần hướng dẫn sử dụng cũng dễ hiểu." },
];

const MASK_SAMPLES: SampleReview[] = [
  { id: 1, rating: 5, title: "Một bước chăm sóc thư giãn", comment: "Mặt nạ ôm khá vừa, tinh chất đủ để dùng thoải mái trong một lần đắp." },
  { id: 2, rating: 4, title: "Dễ dùng", comment: "Bao bì gọn, mở ra và sử dụng nhanh. Mình thích cảm giác da mềm hơn ngay sau khi tháo mặt nạ." },
  { id: 3, rating: 5, title: "Phù hợp buổi tối", comment: "Mình thường dùng vào cuối ngày như một bước thư giãn. Cách dùng đơn giản, không cầu kỳ." },
];

export default function ProductReviews({ product }: { product: Product }) {
  const [selectedRating, setSelectedRating] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [localReviews, setLocalReviews] = useState<LocalReview[]>(() => readLocalReviews(product.id));
  const [status, setStatus] = useState("");
  const samples = product.category === "mask" ? MASK_SAMPLES : SERUM_SAMPLES;
  const reviews = [...localReviews, ...samples];
  const average = (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRating) {
      setStatus("Vui lòng chọn số sao trước khi gửi.");
      return;
    }
    const review: LocalReview = {
      id: Date.now(), rating: selectedRating, name: name.trim().slice(0, 60),
      title: `Đánh giá của ${name.trim().slice(0, 60)}`,
      comment: comment.trim().slice(0, 1000),
    };
    if (!review.name || !review.comment) return;
    const updated = [review, ...localReviews];
    try {
      localStorage.setItem(`paxmoly-reviews-${product.id}`, JSON.stringify(updated));
    } catch {
      setStatus("Trình duyệt không cho phép lưu đánh giá. Vui lòng thử lại.");
      return;
    }
    setLocalReviews(updated);
    setName("");
    setComment("");
    setSelectedRating(0);
    setStatus("Đã thêm đánh giá trên trình duyệt này.");
  }

  return (
    <section className="sample-reviews section" aria-labelledby="sample-reviews-title">
      <div className="container-wide">
        <div className="sample-reviews__heading">
          <div>
            <p className="eyebrow">Product feedback</p>
            <h2 id="sample-reviews-title">Đánh giá sản phẩm</h2>
          </div>
          <span>Đánh giá của bạn chỉ lưu trên trình duyệt này; bình luận mẫu được ghi nhãn riêng.</span>
        </div>

        <div className="sample-reviews__overview">
          <div className="sample-reviews__score">
            <h3>Điểm từ đánh giá đang hiển thị</h3>
            <div><strong>{average}</strong><span><span aria-hidden="true">★★★★★</span><small>{reviews.length} đánh giá ({localReviews.length} cục bộ, {samples.length} mẫu)</small></span></div>
            <p>Có bao gồm nội dung minh họa; không phải điểm đánh giá công khai.</p>
          </div>

          <form className="sample-reviews__rate" onSubmit={submitReview}>
            <h3>Đánh giá sản phẩm này</h3>
            <div className="sample-reviews__star-picker" role="group" aria-label="Chọn số sao">
              {[1, 2, 3, 4, 5].map((stars) => (
                <button key={stars} type="button" aria-label={`${stars} sao`} aria-pressed={selectedRating === stars} onClick={() => { setSelectedRating(stars); setStatus(""); }}>
                  <FiStar className={stars <= selectedRating ? "is-filled" : ""} aria-hidden="true" />
                </button>
              ))}
            </div>
            <label className="sample-reviews__field">Tên hiển thị<input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required placeholder="Tên của bạn" /></label>
            <label className="sample-reviews__field">Nội dung đánh giá<textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={1000} required rows={3} placeholder="Cảm nhận của bạn về sản phẩm" /></label>
            <button className="sample-reviews__submit" type="submit">Gửi đánh giá</button>
            <p role="status">{status || "Không lưu trên máy chủ; chỉ bạn thấy đánh giá này trên trình duyệt hiện tại."}</p>
          </form>
        </div>

        <div className="sample-reviews__list-heading">
          <h3>Đánh giá & bình luận minh họa</h3>
        </div>
        <div className="sample-reviews__list">
          {reviews.slice(0, 3).map((review) => (
            <article className="sample-review" key={review.id}>
              <div className="sample-review__meta"><span aria-hidden="true">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><small>{"name" in review ? "Đánh giá lưu cục bộ" : `Nội dung mẫu ${String(review.id).padStart(2, "0")}`}</small></div>
              <h4>{review.title}</h4>
              <p>{review.comment}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
