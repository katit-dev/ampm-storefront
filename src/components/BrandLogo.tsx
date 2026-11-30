import logo from '@/assets/brand/AmPm-logo.jpg';
export default function BrandLogo({ compact = false, src = logo, alt = 'AMPM Skincare' }: { compact?: boolean; src?: string; alt?: string }) {
  return <span className={'brand-logo' + (compact ? ' brand-logo--compact' : '') + (src === logo ? ' brand-logo--ampm' : '')}><img src={src} alt={alt} /></span>;
}
