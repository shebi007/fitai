import logoUrl from "../assets/logo-icon.png";

interface ProductLogoProps {
  className?: string;
  imageClassName?: string;
  /** Icon only (no "FitAI" wordmark). */
  markOnly?: boolean;
  /** "dark" renders white wordmark for dark backgrounds (default "light"). */
  variant?: "light" | "dark";
}

const ProductLogo = ({
  className = "",
  imageClassName = "h-9 w-9 shrink-0",
  markOnly = false,
  variant = "light",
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
      <span
        className={`text-2xl font-bold ${variant === "dark" ? "text-white" : "text-primary"}`}
      >
        FitAI
      </span>
    </div>
  );
};

export default ProductLogo;
