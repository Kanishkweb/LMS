import User from "../models/userModel.js";

function toLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function applyStreakActivity(user, countDelta = 1) {
  if (!user) return null;

  const now = new Date();
  const today = toLocalDateString(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toLocalDateString(yesterdayDate);

  if (!user.streak) {
    user.streak = {
      current: 0,
      longest: 0,
      lastActiveDate: "",
      weeklyDays: [],
      activityHistory: [],
    };
  }

  if (user.streak.lastActiveDate !== today) {
    if (user.streak.lastActiveDate === yesterday) {
      user.streak.current = (user.streak.current || 0) + 1;
    } else {
      user.streak.current = 1;
    }
    user.streak.longest = Math.max(
      user.streak.longest || 0,
      user.streak.current
    );
    user.streak.lastActiveDate = today;
  }

  const weekSet = new Set(user.streak.weeklyDays || []);
  weekSet.add(today);
  const weekCutoffDate = new Date(now);
  weekCutoffDate.setDate(weekCutoffDate.getDate() - 7);
  const weekCutoff = toLocalDateString(weekCutoffDate);
  user.streak.weeklyDays = Array.from(weekSet).filter((d) => d >= weekCutoff);

  if (!Array.isArray(user.streak.activityHistory)) {
    user.streak.activityHistory = [];
  }

  const existingDay = user.streak.activityHistory.find((d) => d.date === today);
  if (existingDay) {
    existingDay.count = (existingDay.count || 0) + countDelta;
  } else {
    user.streak.activityHistory.push({ date: today, count: countDelta });
  }

  // Retain up to 400 days of rolling daily records
  const yearCutoffDate = new Date(now);
  yearCutoffDate.setDate(yearCutoffDate.getDate() - 400);
  const yearCutoff = toLocalDateString(yearCutoffDate);
  user.streak.activityHistory = user.streak.activityHistory.filter(
    (d) => d.date >= yearCutoff
  );

  return user.streak;
}

export async function recordUserStudyActivity(userId, countDelta = 1) {
  if (!userId) return null;
  const user = await User.findById(userId);
  if (!user) return null;
  const streak = applyStreakActivity(user, countDelta);
  await user.save({ validateBeforeSave: false });
  return streak;
}
