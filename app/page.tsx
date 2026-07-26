"use client";

import { useEffect, useMemo, useState } from "react";

type Note = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  favorite: boolean;
  updatedAt: string;
};

type ThemeId = "grove" | "notebook" | "paper";

const themes: { id: ThemeId; name: string; subtitle: string; colors: string[] }[] = [
  {
    id: "grove",
    name: "Grove",
    subtitle: "森林书刊",
    colors: ["#192b1b", "#e8e4d6", "#c8524a"],
  },
  {
    id: "notebook",
    name: "Notebook",
    subtitle: "纸张索引",
    colors: ["#2d2d2d", "#f8f6f1", "#98d4bb"],
  },
  {
    id: "paper",
    name: "Paper & Ink",
    subtitle: "文学档案",
    colors: ["#faf9f7", "#1a1a1a", "#a9323a"],
  },
];

const initialNotes: Note[] = [
  {
    id: "thinking-system",
    title: "建立我的思考系统",
    content:
      "真正有价值的知识库，不是信息仓库，而是一套能反复调用的思考系统。\n\n## 我希望它帮我做到\n\n- 随时捕捉稍纵即逝的想法\n- 把零散信息整理成自己的观点\n- 在需要时快速找到过去的思考\n- 让知识之间产生新的连接\n\n## 我的原则\n\n先记录，再整理；先连接，再分类。每周留出 30 分钟回顾本周新笔记，把值得长期保留的内容提炼成常青笔记。",
    tags: ["方法论", "知识管理"],
    favorite: true,
    updatedAt: "2026-07-24T08:30:00.000Z",
  },
  {
    id: "reading-notes",
    title: "如何做真正有用的读书笔记",
    content:
      "不要复述整本书。只记录让我改变想法、准备采取行动，或能与已有知识产生连接的内容。\n\n一本书读完后，用自己的话回答三个问题：\n\n1. 这本书最重要的观点是什么？\n2. 它改变了我过去的哪个认知？\n3. 我接下来会做什么不同的事？",
    tags: ["阅读", "方法论"],
    favorite: false,
    updatedAt: "2026-07-23T12:10:00.000Z",
  },
  {
    id: "ai-ideas",
    title: "AI 产品灵感清单",
    content:
      "把每天重复三次以上的信息处理任务记录下来，它们通常都是值得自动化的机会。\n\n- 自动整理会议记录并提取决策\n- 根据收藏内容生成每周主题简报\n- 从项目复盘中发现重复出现的问题",
    tags: ["AI", "产品"],
    favorite: true,
    updatedAt: "2026-07-22T03:20:00.000Z",
  },
  {
    id: "weekly-review",
    title: "每周回顾模板",
    content:
      "## 本周完成\n\n## 重要发现\n\n## 没有完成的事\n\n## 下周最重要的三件事",
    tags: ["复盘", "模板"],
    favorite: false,
    updatedAt: "2026-07-20T14:45:00.000Z",
  },
];

const navItems = [
  { id: "all", label: "全部笔记", symbol: "□" },
  { id: "favorites", label: "我的收藏", symbol: "☆" },
  { id: "recent", label: "最近更新", symbol: "◷" },
];

function formatDate(value: string) {
  const date = new Date(value);
  const today = new Date();
  const day = 24 * 60 * 60 * 1000;
  const diff = Math.floor((today.getTime() - date.getTime()) / day);
  if (diff <= 0) return "今天";
  if (diff === 1) return "昨天";
  if (diff < 7) return `${diff} 天前`;
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function excerpt(content: string) {
  return content.replace(/[#>*_\-\n\d.]/g, " ").replace(/\s+/g, " ").trim();
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [selectedId, setSelectedId] = useState(initialNotes[0].id);
  const [activeView, setActiveView] = useState("all");
  const [activeTag, setActiveTag] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [mobileReading, setMobileReading] = useState(false);
  const [theme, setTheme] = useState<ThemeId>("grove");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("zhiyu-notes");
      if (stored) {
        const parsed = JSON.parse(stored) as Note[];
        if (parsed.length) {
          setNotes(parsed);
          setSelectedId(parsed[0].id);
        }
      }
      const storedTheme = window.localStorage.getItem("zhiyu-theme");
      if (themes.some((item) => item.id === storedTheme)) {
        setTheme(storedTheme as ThemeId);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.querySelector<HTMLInputElement>('[aria-label="搜索笔记"]')?.focus();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem("zhiyu-notes", JSON.stringify(notes));
      window.localStorage.setItem("zhiyu-theme", theme);
    }
  }, [hydrated, notes, theme]);

  const allTags = useMemo(
    () =>
      Array.from(new Set(notes.flatMap((note) => note.tags))).sort((a, b) =>
        a.localeCompare(b, "zh-CN"),
      ),
    [notes],
  );

  const visibleNotes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (activeView === "favorites" && !note.favorite) return false;
        if (activeTag && !note.tags.includes(activeTag)) return false;
        if (!normalized) return true;
        return `${note.title} ${note.content} ${note.tags.join(" ")}`
          .toLowerCase()
          .includes(normalized);
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [activeTag, activeView, notes, query]);

  const selected = notes.find((note) => note.id === selectedId) ?? visibleNotes[0];

  function updateSelected(patch: Partial<Note>) {
    if (!selected) return;
    setNotes((current) =>
      current.map((note) =>
        note.id === selected.id
          ? { ...note, ...patch, updatedAt: new Date().toISOString() }
          : note,
      ),
    );
  }

  function createNote() {
    const note: Note = {
      id: crypto.randomUUID(),
      title: "无标题笔记",
      content: "",
      tags: [],
      favorite: false,
      updatedAt: new Date().toISOString(),
    };
    setNotes((current) => [note, ...current]);
    setSelectedId(note.id);
    setActiveView("all");
    setActiveTag("");
    setEditing(true);
    setMobileSidebar(false);
    setMobileReading(true);
  }

  function deleteSelected() {
    if (!selected) return;
    const remaining = notes.filter((note) => note.id !== selected.id);
    setNotes(remaining);
    setSelectedId(remaining[0]?.id ?? "");
    setEditing(false);
  }

  function chooseView(id: string) {
    setActiveView(id);
    setActiveTag("");
    setMobileSidebar(false);
  }

  return (
    <main className={`knowledge-app theme-${theme}`}>
      <aside className={`sidebar ${mobileSidebar ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">知</span>
          <div>
            <strong>知屿</strong>
            <span>我的知识岛屿</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileSidebar(false)}
            aria-label="关闭菜单"
          >
            ×
          </button>
        </div>

        <button className="new-note" onClick={createNote}>
          <span>＋</span> 新建笔记
        </button>

        <section className="style-lab" aria-label="风格实验室">
          <div className="style-lab-heading">
            <p className="section-label">风格实验室</p>
            <span>即时预览</span>
          </div>
          <div className="theme-options">
            {themes.map((item) => (
              <button
                key={item.id}
                className={`theme-option ${theme === item.id ? "active" : ""}`}
                onClick={() => setTheme(item.id)}
                aria-pressed={theme === item.id}
              >
                <span className="theme-swatches" aria-hidden="true">
                  {item.colors.map((color) => (
                    <i key={color} style={{ background: color }} />
                  ))}
                </span>
                <span className="theme-copy">
                  <strong>{item.name}</strong>
                  <small>{item.subtitle}</small>
                </span>
                <b>{theme === item.id ? "✓" : ""}</b>
              </button>
            ))}
          </div>
        </section>

        <nav aria-label="知识库导航">
          <p className="section-label">知识库</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${
                activeView === item.id && !activeTag ? "active" : ""
              }`}
              onClick={() => chooseView(item.id)}
            >
              <span className="nav-symbol">{item.symbol}</span>
              {item.label}
              {item.id === "all" && <em>{notes.length}</em>}
            </button>
          ))}
        </nav>

        <div className="tag-section">
          <p className="section-label">标签</p>
          {allTags.map((tag, index) => (
            <button
              key={tag}
              className={`tag-link ${activeTag === tag ? "active" : ""}`}
              onClick={() => {
                setActiveTag(tag);
                setActiveView("all");
                setMobileSidebar(false);
              }}
            >
              <span className={`tag-dot dot-${index % 5}`} />
              {tag}
              <em>{notes.filter((note) => note.tags.includes(tag)).length}</em>
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="storage-copy">
            <span>本地空间</span>
            <strong>{notes.length} 篇笔记</strong>
          </div>
          <div className="storage-bar">
            <span style={{ width: `${Math.min(100, 18 + notes.length * 3)}%` }} />
          </div>
          <p>内容仅保存在你的浏览器中</p>
        </div>
      </aside>

      {mobileSidebar && (
        <button
          className="sidebar-backdrop"
          onClick={() => setMobileSidebar(false)}
          aria-label="关闭菜单"
        />
      )}

      <section className="note-index">
        <div className="notebook-tabs" aria-hidden="true">
          <span>灵感</span>
          <span>阅读</span>
          <span>项目</span>
          <span>生活</span>
        </div>
        <header className="index-header">
          <button
            className="menu-button"
            onClick={() => setMobileSidebar(true)}
            aria-label="打开菜单"
          >
            ☰
          </button>
          <div className="search-box">
            <span>⌕</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索你的知识库..."
              aria-label="搜索笔记"
            />
            <kbd>⌘ K</kbd>
          </div>
        </header>

        <div className="index-title">
          <div>
            <p>KNOWLEDGE BASE</p>
            <h1>{activeTag || navItems.find((item) => item.id === activeView)?.label}</h1>
          </div>
          <span>{visibleNotes.length} 篇</span>
        </div>

        <div className="note-list">
          {visibleNotes.map((note) => (
            <button
              key={note.id}
              onClick={() => {
                setSelectedId(note.id);
                setEditing(false);
                setMobileReading(true);
              }}
              className={`note-card ${selected?.id === note.id ? "selected" : ""}`}
            >
              <div className="note-card-top">
                <h2>{note.title || "无标题笔记"}</h2>
                {note.favorite && <span className="favorite-star">★</span>}
              </div>
              <p>{excerpt(note.content) || "开始写下你的想法..."}</p>
              <footer>
                <span>{formatDate(note.updatedAt)}</span>
                <div>
                  {note.tags.slice(0, 2).map((tag) => (
                    <i key={tag}>{tag}</i>
                  ))}
                </div>
              </footer>
            </button>
          ))}
          {!visibleNotes.length && (
            <div className="empty-list">
              <span>⌕</span>
              <strong>没有找到笔记</strong>
              <p>换个关键词，或者新建一篇笔记。</p>
            </div>
          )}
        </div>
      </section>

      <article className={`reader ${mobileReading ? "reader-mobile-open" : ""}`}>
        {selected ? (
          <>
            <header className="reader-toolbar">
              <div className="breadcrumbs">
                <button
                  className="mobile-back"
                  onClick={() => setMobileReading(false)}
                  aria-label="返回笔记列表"
                >
                  ←
                </button>
                <span>全部笔记</span>
                <b>/</b>
                <strong>{selected.title || "无标题笔记"}</strong>
              </div>
              <div className="reader-actions">
                <button
                  className={selected.favorite ? "is-favorite" : ""}
                  onClick={() => updateSelected({ favorite: !selected.favorite })}
                  aria-label={selected.favorite ? "取消收藏" : "收藏"}
                  title={selected.favorite ? "取消收藏" : "收藏"}
                >
                  {selected.favorite ? "★" : "☆"}
                </button>
                <button
                  onClick={() => setEditing((value) => !value)}
                  className={editing ? "editing-toggle" : ""}
                >
                  {editing ? "完成" : "编辑"}
                </button>
                <button
                  className="delete-button"
                  onClick={deleteSelected}
                  aria-label="删除笔记"
                  title="删除笔记"
                >
                  ×
                </button>
              </div>
            </header>

            <div className="reader-content" data-watermark="01">
              {editing ? (
                <div className="editor">
                  <input
                    className="title-input"
                    value={selected.title}
                    onChange={(event) => updateSelected({ title: event.target.value })}
                    aria-label="笔记标题"
                  />
                  <input
                    className="tags-input"
                    value={selected.tags.join("，")}
                    onChange={(event) =>
                      updateSelected({
                        tags: event.target.value
                          .split(/[，,]/)
                          .map((tag) => tag.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="添加标签，用逗号分隔"
                    aria-label="笔记标签"
                  />
                  <textarea
                    value={selected.content}
                    onChange={(event) => updateSelected({ content: event.target.value })}
                    placeholder="从这里开始写下你的想法..."
                    aria-label="笔记内容"
                    autoFocus
                  />
                </div>
              ) : (
                <>
                  <div className="article-heading">
                    <p>更新于 {formatDate(selected.updatedAt)}</p>
                    <h1>{selected.title || "无标题笔记"}</h1>
                    <div className="article-tags">
                      {selected.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                  <div className="article-body">
                    {selected.content.split("\n").map((line, index) => {
                      if (line.startsWith("## ")) {
                        return <h2 key={index}>{line.slice(3)}</h2>;
                      }
                      if (/^\d+\.\s/.test(line)) {
                        return <p className="numbered" key={index}>{line}</p>;
                      }
                      if (line.startsWith("- ")) {
                        return <p className="bullet" key={index}>{line.slice(2)}</p>;
                      }
                      return line ? <p key={index}>{line}</p> : <br key={index} />;
                    })}
                  </div>
                </>
              )}
            </div>

            {!editing && (
              <footer className="reader-footer">
                <span>最后编辑于 {formatDate(selected.updatedAt)}</span>
                <span>{selected.content.length} 字</span>
              </footer>
            )}
          </>
        ) : (
          <div className="empty-reader">
            <span>知</span>
            <h1>开始建立你的知识岛屿</h1>
            <p>每一条笔记，都是一块可以连接的陆地。</p>
            <button onClick={createNote}>新建第一篇笔记</button>
          </div>
        )}
      </article>
    </main>
  );
}
