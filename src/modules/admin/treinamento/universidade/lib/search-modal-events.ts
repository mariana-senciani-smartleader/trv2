/** Custom event to open the global search modal from anywhere (e.g. header). */
export const SEARCH_MODAL_OPEN_EVENT = "smartleader-open-search-modal"

export function dispatchOpenSearchModal() {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(SEARCH_MODAL_OPEN_EVENT))
}

/** Custom event to open the VideoDetailModal for a specific content id from anywhere. */
export const OPEN_VIDEO_CONTENT_EVENT = "smartleader-open-video-content"

export function dispatchOpenVideoContent(contentId: string) {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(OPEN_VIDEO_CONTENT_EVENT, { detail: { contentId } }))
}

/** Custom event to navigate to the full-page training calendar from anywhere (e.g. header popover). */
export const OPEN_CALENDAR_PAGE_EVENT = "smartleader-open-calendar-page"

export function dispatchOpenCalendarPage() {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(OPEN_CALENDAR_PAGE_EVENT))
}
