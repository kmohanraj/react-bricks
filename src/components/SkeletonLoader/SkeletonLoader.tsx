import "./skeleton-loader.scss";

type Props = {
  label: string;
  rows?: number;
  className?: string;
};

export const SkeletonLoader = ({ label, rows = 3, className = "" }: Props) => (
  <div className={`skeleton-loader ${className}`} role="status">
    <div className="skeleton-label">{label}</div>
    {Array.from({ length: rows }, (_, index) => (
      <span key={index} className="skeleton-line" aria-hidden="true" />
    ))}
  </div>
);

