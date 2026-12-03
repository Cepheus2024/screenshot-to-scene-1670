import { PRODUCT_NAME } from "@/lib/product";

export function ProductMark({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true">
      <path d="M14 2.5 23.9 8v12L14 25.5 4.1 20V8L14 2.5Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="m14 7 5.8 3.3v6.8L14 20.4l-5.8-3.3v-6.8L14 7Z" stroke="currentColor" strokeWidth="1.2" opacity=".72" />
      <circle cx="14" cy="13.7" r="2.3" fill="currentColor" />
      <path d="M14 2.5v4M23.9 8l-3.7 2.1M23.9 20l-3.7-2.1M14 25.5v-4.6M4.1 20l3.7-2.1M4.1 8l3.7 2.1" stroke="currentColor" strokeWidth="1" opacity=".55" />
    </svg>
  );
}

export function ProductBrand({ subtitle = "Multimodal intelligence" }: { subtitle?: string }) {
  return (
    <div className="sf-brand">
      <span className="sf-brand-mark" aria-hidden="true"><ProductMark /></span>
      <span className="sf-brand-copy">
        <span className="sf-brand-name">{PRODUCT_NAME}</span>
        <span className="sf-brand-subtitle">{subtitle}</span>
      </span>
    </div>
  );
}
