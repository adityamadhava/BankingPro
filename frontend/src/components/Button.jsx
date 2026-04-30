const styleMap = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost"
};

export default function Button({ variant = "primary", className = "", ...props }) {
  const variantClass = styleMap[variant] || styleMap.primary;
  return <button className={`btn ${variantClass} ${className}`.trim()} {...props} />;
}
