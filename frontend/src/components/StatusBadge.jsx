const STATUS_LABELS = {
  waiting: 'En attente',
  called: 'Appelé',
  in_consultation: 'En consultation',
  completed: 'Terminé',
  absent: 'Absent',
  cancelled: 'Annulé',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}
