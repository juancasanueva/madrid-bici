/** The line on the cover that hides the city while it is on its way. */
export class Cover {
  private lost = false
  constructor(private readonly line: { textContent: string | null }) {}

  say(what: string) { if (!this.lost) this.line.textContent = what }
  /** What went wrong first stays there: other files may still be coming and tell how far they are. */
  fail(error: unknown) { this.say(String((error as Error)?.message ?? error)); this.lost = true }
}
