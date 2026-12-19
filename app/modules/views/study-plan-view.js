/**
 * study-plan-view.js
 * "Today" summary (streak, due), 14-day review forecast and weekly workload.
 */

import { forecastReviews, lessonReviewSchedule, computeWorkload, computeStreak, summarizeToday } from '../planner.js';
import { escapeHtml } from './card-review-view.js';

export function renderStudyPlanHTML({ course, cards, progress, now = new Date() }) {
  const today = summarizeToday({ course, cards, progress, now });
  const streak = computeStreak(progress?.studyDays, now);
  const forecast = forecastReviews(cards, progress, { days: 14, now });
  const max = Math.max(1, ...forecast.map(f => f.count));
  const workload = computeWorkload(course, progress);
  const lessonReviews = lessonReviewSchedule(course, progress, { spacing: course?.study_plan?.spacing, days: 14, now });
  const todayKey = forecast[0]?.date;
  const lessonsToday = lessonReviews.filter(r => r.date === todayKey);

  const bars = forecast.map(f => `
    <div class="fc-bar" title="${f.date}: ${f.count} cards" data-date="${f.date}" data-count="${f.count}">
      <div class="fc-bar-fill" style="height:${Math.round(f.count / max * 100)}%"></div>
      <div class="fc-bar-label">${f.date.slice(8)}</div>
    </div>`).join('');

  const hours = workload.weeklyHours
    ? `<div class="text-muted" style="font-size:13px">Plan: ${workload.weeklyHours} h/week (~${workload.dailyMinutes} min/day) · ${Math.round(workload.remainingMinutes / 60 * 10) / 10} h of lessons left${workload.weeksRemaining ? ` · ≈ ${workload.weeksRemaining} week${workload.weeksRemaining === 1 ? '' : 's'}` : ''}</div>
       ${workload.thisWeek.length ? `<details><summary>This week's lessons (${workload.thisWeek.length})</summary><ul style="padding-left:1.2rem;font-size:13px">${workload.thisWeek.map(l => `<li>${escapeHtml(l.title)} · ${l.minutes}m</li>`).join('')}</ul></details>` : ''}`
    : '';

  return `
    <div class="card" id="study-summary" style="margin-bottom:12px">
      <div class="flex gap-8 items-center" style="flex-wrap:wrap">
        <span class="badge ${streak.current > 0 ? 'badge-green' : 'badge-gray'}" data-testid="streak">🔥 ${streak.current}-day streak${streak.studiedToday ? '' : ' · study today to keep it'}</span>
        <span class="badge badge-amber" data-testid="due-summary">${today.limited} card${today.limited === 1 ? '' : 's'} due today${today.capped ? ` (${today.due} before daily limit)` : ''}</span>
        ${lessonsToday.length ? `<span class="badge badge-gray">${lessonsToday.length} lesson review${lessonsToday.length === 1 ? '' : 's'} today</span>` : ''}
        <span class="text-muted" style="font-size:12px">longest streak ${streak.longest}</span>
      </div>
      ${hours}
      <details style="margin-top:8px"><summary>Review forecast (next 14 days)</summary>
        <div class="fc-forecast" id="review-forecast">${bars}</div>
        ${lessonReviews.length ? `<ul style="padding-left:1.2rem;font-size:12px" class="text-muted">${lessonReviews.slice(0, 10).map(r => `<li>${r.date}: revisit "${escapeHtml(r.title)}" (review ${r.step})</li>`).join('')}</ul>` : ''}
      </details>
    </div>`;
}
