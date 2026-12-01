/**
 * Sidebar collapse state. Persisted in localStorage and mirrored onto
 * <html data-sidebar> by an inline script before first paint, so the
 * server can prerender one default without a flash.
 */
export const SIDEBAR_KEY = "bedrock:sidebar";

export const SIDEBAR_SCRIPT = `(function(){try{if(localStorage.getItem("${SIDEBAR_KEY}")==="collapsed")document.documentElement.setAttribute("data-sidebar","collapsed")}catch(e){}})()`;

export function isSidebarCollapsed(): boolean {
  return document.documentElement.getAttribute("data-sidebar") === "collapsed";
}

export function setSidebarCollapsed(collapsed: boolean) {
  const root = document.documentElement;
  if (collapsed) root.setAttribute("data-sidebar", "collapsed");
  else root.removeAttribute("data-sidebar");
  try {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? "collapsed" : "expanded");
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only.
  }
  window.dispatchEvent(new Event("bedrock:sidebar"));
}
