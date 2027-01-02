
function Loader({
  size = "md",
  color = "teal",
  text = "Loading...",
  fullScreen = false,
  showText = true,
  className = "",
}) {
  const sizes = {
    sm: "h-5 w-5 border-2",
    md: "h-8 w-8 border-[3px]",
    lg: "h-12 w-12 border-4",
  };

  const colors = {
    teal: "border-teal-600",
    white: "border-white",
    slate: "border-slate-600",
    blue: "border-blue-600",
  };

  return (
    <div
      className={`
        flex flex-col items-center justify-center gap-3
        ${fullScreen ? "min-h-screen w-full" : "w-full py-8"}
        ${className}
      `}
      role="status"
      aria-live="polite"
    >
      <div
        className={`
          ${sizes[size] || sizes.md}
          ${colors[color] || colors.teal}
          animate-spin rounded-full border-r-transparent
        `}
        aria-hidden="true"
      />

      {showText && (
        <p className="text-sm font-medium text-slate-500">
          {text}
        </p>
      )}
    </div>
  );
}

export default Loader;
