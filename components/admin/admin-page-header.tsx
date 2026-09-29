export function AdminPageHeader({
  eyebrow = "Gestion",
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
      <div>
        <p className="text-uppercase fw-bold mb-2" style={{ color: "#8b1e24", fontSize: 11, letterSpacing: "0.13em" }}>{eyebrow}</p>
        <h1 className="h2 fw-bold mb-1">{title}</h1>
        <p className="admin-muted small mb-0">{description}</p>
      </div>
      {action}
    </div>
  );
}
