export default function SidebarItem({ icon: Icon, label, active }) {
  return (
    <button className={`sidebar-item ${active ? "active" : ""}`}>
      <span className="sidebar-icon-wrapper">
        <Icon size={18} />
      </span>
      {label}
    </button>
  );
}
