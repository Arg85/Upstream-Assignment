export function daysUntil(date){
  const now = new Date();
  const d = new Date(date);
  const diffMs = d.getTime() - now.getTime();
  return Math.floor(diffMs / (1000*60*60*24));
}

export default function calculateRisk(task) {
  const daysLeft = Math.max(0, daysUntil(task.dueDate));
  let score = 0;

  // Rule weights (tweak as needed)
  const DEP_WEIGHT = 10;     // per unresolved dependency
  const URGENCY_HIGH = 40;   // < 3 days
  const URGENCY_MED = 20;    // < 7 days
  const STATUS_PENDING = 20;
  const STATUS_INPROG = 10;

  score += (task.dependencies?.length || 0) * DEP_WEIGHT;
  score += daysLeft < 3 ? URGENCY_HIGH : daysLeft < 7 ? URGENCY_MED : 0;
  score += task.status === 'pending' ? STATUS_PENDING : (task.status === 'in-progress' ? STATUS_INPROG : 0);

  return Math.min(100, Math.max(0, Math.round(score)));
}
