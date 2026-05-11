import logoUrl from "../assets/favicon.png";

interface ProductLogoProps {
  className?: string;
  imageClassName?: string;
  /** Icon only (no “FitAI” wordmark). */
  markOnly?: boolean;
}

const ProductLogo = ({
  className = "",
  imageClassName = "h-9 w-9 shrink-0",
  markOnly = false,
}: ProductLogoProps): JSX.Element => {
  const img = (
    <img src={logoUrl} alt="FitAI" className={`object-contain ${imageClassName}`} />
  );
  if (markOnly) {
    return <div className={className}>{img}</div>;
  }
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {img}
      <span className="text-xl font-bold text-primary">FitAI</span>
    </div>
  );
};

export default ProductLogo;
