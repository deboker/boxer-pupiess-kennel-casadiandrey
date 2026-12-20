import { CalendarContext } from "./calendar-context.js";

export default function CalendarProvider({ initialDay, children }) {
  return <CalendarContext.Provider value={initialDay}>{children}</CalendarContext.Provider>;
}
