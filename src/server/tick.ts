/**
 * The five-minute tick: cancel online orders left unpaid for half an hour and
 * send same-day booking reminders.
 *
 * It runs on the KitchenRoom Durable Object's alarm, not a cron trigger, so
 * it doesn't take one of the account's five cron slots (Workers Free plan).
 * The Worker wakes the alarm on its first request (see worker.ts), and the
 * alarm then sets itself again every five minutes.
 */
import { localNow } from '../domain/schedule';
import { sendReminders } from './notify';
import { expireUnpaid } from './payments';

export const TICK_MS = 5 * 60_000;

export async function runTick(env: Env, at = new Date()) {
  const { date, minutes } = localNow(at, env.TIMEZONE);
  await Promise.allSettled([expireUnpaid(env, at), sendReminders(env, date, minutes)]);
}
