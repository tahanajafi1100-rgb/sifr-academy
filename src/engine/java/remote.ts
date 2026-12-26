/**
 * Optional: a real Java server. Off unless the site is built with VITE_JAVA_RUNNER_URL.
 *
 * Contract: POST { "code": string, "stdin": string } -> { "output": string }
 * The address is public once the site is built, so it must point at a service you run that sandboxes the
 * code, limits time and memory, and allows requests from your site's origin. Any key it needs stays on
 * that server; never put one in a VITE_ variable. See README, "Running real Java".
 */
import type { Loc } from '../../content/dsl.ts';

const URL_ = (import.meta.env.VITE_JAVA_RUNNER_URL as string | undefined)?.trim();

/** http is only accepted for a server on the same computer, to try things out. */
export const hasRealJava = !!URL_ && /^https:\/\/|^http:\/\/localhost[:/]/.test(URL_);

/** What the server printed, or why there is no answer. */
export type RealRun = { output: string } | { problem: Loc };

export async function runRealJava(code: string, stdin: string): Promise<RealRun> {
  try {
    const res = await fetch(URL_!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, stdin }), signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return { problem: [`The Java server answered with error ${res.status}.`, `أجاب خادم جافا بالخطأ ${res.status}.`] };
    const data = (await res.json()) as { output?: unknown };
    return typeof data.output === 'string' ? { output: data.output } : { problem: ['The Java server sent an answer this page does not understand.', 'أرسل خادم جافا إجابة لا تفهمها هذه الصفحة.'] };
  } catch (e) {
    return { problem: e instanceof DOMException && e.name === 'TimeoutError' ? ['The Java server did not answer within 20 seconds.', 'لم يُجب خادم جافا خلال 20 ثانية.'] : ['The Java server could not be reached.', 'تعذّر الوصول إلى خادم جافا.'] };
  }
}
