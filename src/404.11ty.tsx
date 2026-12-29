import type { TemplateData } from "../types/templates.ts";

export const data = {
    layout: "base.11ty.tsx",
    title: "找不到頁面",
    permalink: "/404.html",
    eleventyExcludeFromCollections: true,
};

export default function ({ collections }: TemplateData) {
    const urls = collections.posts.map((post) => post.url).filter(Boolean);
    return (
        <>
            <h1>404 — 找不到頁面</h1>
            <p>這個網址不存在，或文章已經搬移。試試其他分支吧。</p>
            <pre className="branches">
                <code>
                    <strong>match</strong>
                    {" find_page url "}
                    <strong>with</strong>
                    {"\n"}
                    {"| Some page -> render page\n| None -> "}
                    <span>(* 你在這裡 *)</span>
                    {"\n"}
                    {"    choose [\n      "}
                    <a href="/" aria-label="go_home 回首頁">
                        go_home
                    </a>
                    {";\n      "}
                    <a href="/posts/" aria-label="browse_posts 瀏覽文章">
                        browse_posts
                    </a>
                    {";"}
                    {urls.length > 0 && (
                        <span hidden data-articles={JSON.stringify(urls)}>
                            {"\n      "}
                            <a aria-label="random_post 隨機文章">random_post</a>
                        </span>
                    )}
                    {"\n    ]"}
                </code>
            </pre>
            <script type="module" src="/assets/pipeline.js" />
        </>
    );
}
