import dayjs from "dayjs";

export default function TrialPill({
  trialEnd,
}: {
  trialEnd?: Date | string | null;
}) {
  if (!trialEnd) return null;

  const daysLeft = dayjs(trialEnd).diff(dayjs(), "day");

  if (daysLeft <= 0) return null;

  const totalDays = 30;
  const progress = Math.max(
    0,
    Math.min(100, ((totalDays - daysLeft) / totalDays) * 100),
  );

  return (
    <div className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
      <div
        className="relative h-1.5 w-16 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
        aria-hidden="true"
      >
        <div
          className="bg-primary absolute inset-y-0 left-0 rounded-full opacity-60"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span>{daysLeft} Days Left</span>
    </div>
  );
}
