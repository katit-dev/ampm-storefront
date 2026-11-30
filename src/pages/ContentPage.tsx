import { Link, useParams } from "react-router-dom";
import PageDocument from "@/components/PageDocument";
import { PATHS } from "@/config/paths";
import { cmsEnabled, CmsResponseError, useCmsPage } from "@/hooks/data/useCmsContent";
import NotFoundPage from "@/pages/NotFoundPage";

export default function ContentPage() {
  const { slug = "" } = useParams();
  const query = useCmsPage(slug);
  const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 160;

  if (!validSlug || (query.error instanceof CmsResponseError && query.error.status === 404)) {
    return <NotFoundPage />;
  }
  if (!cmsEnabled) {
    return (
      <section className="empty-state empty-state--page">
        <h1>Trang đang được cập nhật</h1>
        <p>Bạn vui lòng quay lại sau hoặc liên hệ AMPM để được hỗ trợ.</p>
        <Link className="button button--outline" to={PATHS.HOME}>Về trang chủ</Link>
      </section>
    );
  }
  if (query.isError && !query.data) {
    return (
      <section className="empty-state empty-state--page" role="alert">
        <h1>Chưa tải được nội dung</h1>
        <p>Vui lòng kiểm tra kết nối và thử lại.</p>
        <button className="button button--outline" type="button" onClick={() => void query.refetch()}>Thử lại</button>
      </section>
    );
  }
  if (!query.data) {
    return <div className="detail-loading" role="status" aria-label="Đang tải nội dung trang" />;
  }
  const page = query.data;
  return (
    <article className="container-wide cms-text-page">
      <nav className="cms-text-page__breadcrumb" aria-label="Đường dẫn">
        <Link to={PATHS.HOME}>Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">{page.title}</span>
      </nav>
      <h1>{page.title}</h1>
      {page.excerpt && <p className="cms-text-page__excerpt">{page.excerpt}</p>}
      <PageDocument content={page.content} />
    </article>
  );
}
