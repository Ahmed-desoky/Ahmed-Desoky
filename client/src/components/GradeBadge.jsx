const labels = {
  excellent: 'ممتاز',
  very_good: 'جيد جداً',
  good: 'جيد',
  repeat: 'إعادة',
};

export default function GradeBadge({ grade }) {
  if (!grade) return <span className="text-gray-500 text-sm">—</span>;
  return (
    <span className={`grade-${grade} px-2 py-0.5 rounded-full text-xs font-semibold`}>
      {labels[grade] || grade}
    </span>
  );
}
