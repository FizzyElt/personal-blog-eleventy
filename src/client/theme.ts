type Theme = "light" | "dark";
const storageKey = "blog-theme";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;

function readPreference(): Theme | undefined {
    try {
        const value = localStorage.getItem(storageKey);
        return value === "light" || value === "dark" ? value : undefined;
    } catch {
        return undefined;
    }
}

let preference = readPreference();
let button: HTMLButtonElement | null = null;

function applyTheme(): void {
    const theme = preference ?? (systemTheme.matches ? "dark" : "light");
    root.dataset.theme = theme;
    if (button) {
        const label = theme === "dark" ? "切換至明亮模式" : "切換至深色模式";
        button.setAttribute("aria-label", label);
        button.title = label;
    }
    window.dispatchEvent(new Event("themechange"));
}

// Runs in the head before styles and page content to avoid a theme flash.
applyTheme();
systemTheme.addEventListener("change", () => {
    if (!preference) applyTheme();
});
window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
        preference = readPreference();
        applyTheme();
    }
});
document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector<HTMLButtonElement>(".theme-toggle");
    if (!button) return;
    button.hidden = false;
    button.addEventListener("click", () => {
        preference = root.dataset.theme === "dark" ? "light" : "dark";
        try {
            localStorage.setItem(storageKey, preference);
        } catch {
            // Switching still works when browser storage is unavailable.
        }
        applyTheme();
    });
    applyTheme();
});

// Render the drawing in discrete frames for tab bars that only display static SVGs.
document.addEventListener("DOMContentLoaded", () => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
    const source = document.querySelector<SVGSVGElement>(".brand-icon svg");
    if (!icon || !source) return;

    const bird = source.cloneNode(true) as SVGSVGElement;
    bird.querySelectorAll("style, .facets").forEach((element) => element.remove());
    bird.setAttribute("stroke-width", "46");
    bird.setAttribute("viewBox", "80 70 944 944");
    bird.querySelector("g[stroke-width]")?.removeAttribute("stroke-width");
    const fills = bird.querySelectorAll(".ink");
    for (const polygon of bird.querySelectorAll<SVGPolygonElement>("polygon[data-small]")) {
        polygon.setAttribute("points", polygon.dataset.small!);
        delete polygon.dataset.small;
    }
    const paths = bird.querySelectorAll("path");
    paths.forEach((path) => {
        if (path.dataset.small) {
            path.setAttribute("d", path.dataset.small);
            delete path.dataset.small;
        }
        path.removeAttribute("stroke-width");
    });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    const draw = () => {
        window.clearTimeout(timer);
        bird.setAttribute("color", getComputedStyle(source).color);
        let frame = reduced.matches ? 16 : 0;
        const update = () => {
            paths.forEach((path, index) => {
                path.setAttribute("stroke-dasharray", "1");
                path.setAttribute(
                    "stroke-dashoffset",
                    String(Math.max(0, Math.min(1, 1 - (frame - index * 2) / 10))),
                );
            });
            for (const fill of fills) {
                fill.setAttribute(
                    "fill-opacity",
                    String(Math.max(0, Math.min(1, (frame - 8) / 5))),
                );
            }
            icon.href = "data:image/svg+xml," + encodeURIComponent(bird.outerHTML);
            if (++frame <= 16) timer = window.setTimeout(update, 100);
        };
        update();
    };

    window.addEventListener("themechange", () => {
        for (const animation of source.getAnimations({ subtree: true })) {
            animation.currentTime = 0;
            animation.play();
        }
        draw();
    });
    reduced.addEventListener("change", draw);
    draw();
});
