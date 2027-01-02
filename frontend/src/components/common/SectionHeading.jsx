
function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className = "",
}) {
  const alignment = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  return (
    <div
      className={`
        mb-12
        ${alignment[align] || alignment.center}
        ${className}
      `}
    >
      {eyebrow && (
        <p className="mb-2 text-sm font-semibold tracking-wider text-teal-600 uppercase">
          {eyebrow}
        </p>
      )}

      <h2 className="text-3xl font-bold text-slate-800 md:text-4xl">
        {title}
      </h2>

      {description && (
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

export default SectionHeading;
