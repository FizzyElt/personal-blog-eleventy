function randomItem<T>(items: T[]) {
    return items[Math.floor(Math.random() * items.length)];
}

function initBrowser(panel: HTMLElement) {
    const section = panel.querySelector<HTMLSelectElement>("#section")!;
    const tag = panel.querySelector<HTMLSelectElement>("#tag")!;
    const order = panel.querySelector<HTMLSelectElement>("#order")!;
    const limit = panel.querySelector<HTMLSelectElement>("#limit")!;
    const output = panel.querySelector("output")!;
    const list = document.querySelector<HTMLUListElement>(".article-list")!;
    const entries = Array.from(list.querySelectorAll("li"), (node, index) => ({
        index,
        node,
        tags: JSON.parse(node.dataset.tags!) as string[],
        title: node.querySelector("a")!.textContent,
        dated: !!node.querySelector("time"),
    }));

    const reset = panel.querySelector<HTMLButtonElement>("#reset")!;
    function render(shuffle = false) {
        reset.hidden = !shuffle;
        const matches = entries.filter((entry) => !tag.value || entry.tags.includes(tag.value));
        if (order.value === "oldest") {
            matches.sort(
                (a, b) => Number(b.dated) - Number(a.dated) || (a.dated ? b.index - a.index : 0),
            );
        } else if (order.value === "asc" || order.value === "desc") {
            const direction = order.value === "asc" ? 1 : -1;
            matches.sort((a, b) => direction * a.title.localeCompare(b.title, "zh-TW"));
        }
        const visible =
            shuffle && matches.length
                ? [randomItem(matches)]
                : matches.slice(0, Number(limit.value) || matches.length);
        list.replaceChildren(...visible.map((entry) => entry.node));
        output.textContent = `${visible.length} / ${matches.length} 篇`;
    }

    section.addEventListener("change", () => {
        const path = `/${section.value}/`;
        section.value = section.querySelector<HTMLOptionElement>("option[selected]")!.value;
        location.assign(path);
    });
    for (const select of [tag, order, limit]) {
        select.addEventListener("change", () => render());
    }
    reset.addEventListener("click", () => render());
    panel.querySelector("#shuffle")!.addEventListener("click", () => render(true));
    render();
    panel.hidden = false;
}

const panel = document.querySelector<HTMLElement>(".pipeline");
if (panel) initBrowser(panel);

const randomBranch = document.querySelector<HTMLElement>("[data-articles]");
if (randomBranch) {
    const urls: string[] = JSON.parse(randomBranch.dataset.articles!);
    randomBranch.querySelector("a")!.href = randomItem(urls);
    randomBranch.hidden = false;
}
