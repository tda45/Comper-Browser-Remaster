const tabsContainer = document.getElementById("tabs") as HTMLDivElement;
const content = document.getElementById("content") as HTMLDivElement;
const urlBar = document.getElementById("urlBar") as HTMLInputElement;

let tabCounter = 0;
let activeWebview: Electron.WebviewTag | null = null;

function createWebview(url: string, id: string) {
  const webview = document.createElement("webview") as Electron.WebviewTag;
  webview.src = url;
  webview.setAttribute("allowpopups", "true");
  webview.dataset.id = id;
  webview.classList.add("active");

  webview.addEventListener("did-navigate", (e: any) => {
    if (webview === activeWebview) {
      urlBar.value = e.url;
    }
  });

  webview.addEventListener("page-title-updated", (e: any) => {
    const tab = document.querySelector(`.tab[data-id="${id}"]`);
    if (tab) {
      const titleSpan = tab.querySelector(".title");
      if (titleSpan) titleSpan.textContent = e.title;
    }
  });

  return webview;
}

function switchTab(id: string) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll("webview").forEach(w => w.classList.remove("active"));

  const tab = document.querySelector(`.tab[data-id="${id}"]`);
  const webview = document.querySelector(`webview[data-id="${id}"]`) as Electron.WebviewTag;

  if (tab && webview) {
    tab.classList.add("active");
    webview.classList.add("active");
    activeWebview = webview;
    urlBar.value = webview.getURL();
  }
}

function closeTab(id: string) {
  const tab = document.querySelector(`.tab[data-id="${id}"]`);
  const webview = document.querySelector(`webview[data-id="${id}"]`);

  if (!tab || !webview) return;

  const isActive = tab.classList.contains("active");

  tab.remove();
  webview.remove();

  if (isActive) {
    const lastTab = document.querySelector(".tab") as HTMLElement;
    if (lastTab) {
      switchTab(lastTab.dataset.id!);
    }
  }
}

(window as any).addTab = () => {
  tabCounter++;
  const id = tabCounter.toString();

  const tab = document.createElement("div");
  tab.className = "tab";
  tab.dataset.id = id;

  const title = document.createElement("span");
  title.className = "title";
  title.textContent = "New Tab";

  const close = document.createElement("span");
  close.className = "close-btn";
  close.textContent = "✕";

  close.onclick = (e) => {
    e.stopPropagation();
    closeTab(id);
  };

  tab.appendChild(title);
  tab.appendChild(close);

  tab.onclick = () => switchTab(id);

  const webview = createWebview("https://www.google.com", id);

  tabsContainer.appendChild(tab);
  content.appendChild(webview);

  switchTab(id);
};

(window as any).handleKey = (e: KeyboardEvent) => {
  if (e.key === "Enter" && activeWebview) {
    let url = urlBar.value.trim();

    if (!url.startsWith("http")) {
      url = "https://www.google.com/search?q=" + encodeURIComponent(url);
    }

    activeWebview.src = url;
  }
};

(window as any).goBack = () => {
  if (activeWebview?.canGoBack()) activeWebview.goBack();
};

(window as any).goForward = () => {
  if (activeWebview?.canGoForward()) activeWebview.goForward();
};

(window as any).refresh = () => {
  activeWebview?.reload();
};

(window as any).addTab();