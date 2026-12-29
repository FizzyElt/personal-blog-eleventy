import type { CollectionItem, ContentData } from "../../types/content.ts";
import type { TemplateHelpers } from "../../types/templates.ts";

import ArticleList from "./article-list.tsx";

export default function ArticleBrowser({
    section,
    entries,
    dateISO,
}: {
    section: NonNullable<ContentData["section"]>;
    entries: CollectionItem[];
    dateISO: TemplateHelpers["dateISO"];
}) {
    const tags = [...new Set(entries.flatMap((entry) => entry.data.tags ?? []))].sort((a, b) =>
        a.localeCompare(b, "zh-TW"),
    );
    const dated = entries.some((entry) => entry.data.date);
    return (
        <>
            <div className="pipeline" hidden>
                <select aria-label="文章分類" id="section" defaultValue={section}>
                    {["posts", "notes", "tech"].map((name) => (
                        <option key={name}>{name}</option>
                    ))}
                </select>
                <div>
                    {'|> filter (has_tag "'}
                    <select aria-label="標籤" id="tag">
                        <option value="">All</option>
                        {tags.map((tag) => (
                            <option key={tag}>{tag}</option>
                        ))}
                    </select>
                    {'")'}
                </div>
                <div>
                    {"|> sort_by "}
                    <select aria-label="排序" id="order">
                        {dated ? (
                            <>
                                <option value="newest">Newest</option>
                                <option value="oldest">Oldest</option>
                            </>
                        ) : (
                            <>
                                <option value="asc">TitleAsc</option>
                                <option value="desc">TitleDesc</option>
                            </>
                        )}
                    </select>
                </div>
                <div>
                    {"|> take "}
                    <select aria-label="顯示篇數" id="limit">
                        <option value="">All</option>
                        {[1, 5, 10, 20].map((n) => (
                            <option key={n}>{n}</option>
                        ))}
                    </select>
                </div>
                <div className="pipeline-actions">
                    <button type="button" id="shuffle" aria-label="隨機挑一篇">
                        shuffle |&gt; take 1
                    </button>
                    <button type="button" hidden id="reset">
                        返回列表
                    </button>
                    <output aria-live="polite" />
                </div>
            </div>
            <ArticleList entries={entries} dateISO={dateISO} filterable />
            <script type="module" src="/assets/pipeline.js" />
        </>
    );
}
