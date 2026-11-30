// Client-only mount of the real Excalidraw editor inside an article.
//
// The article body is server-rendered to a plain HTML string and injected via
// {@html}, so an interactive component can't be part of the markdown tree.
// Instead the markdown carries a placeholder <div data-excalidraw-src="...">,
// and the article page calls mountExcalidraw() on each such node after mount.
// Everything (react, react-dom, @excalidraw/excalidraw and its CSS) is
// dynamically imported so the ~2.8 MB editor only loads on articles that
// actually embed a diagram.

import '@excalidraw/excalidraw/index.css';

export type ExcalidrawTheme = 'light' | 'dark';

export type ExcalidrawHandle = {
  unmount: () => void;
  setTheme: (theme: ExcalidrawTheme) => void;
};

export async function mountExcalidraw(
  container: HTMLElement,
  src: string,
  initialTheme: ExcalidrawTheme = 'dark'
): Promise<ExcalidrawHandle> {
  const scene = await (await fetch(src)).json();

  const [{ Excalidraw }, React, ReactDOM] = await Promise.all([
    import('@excalidraw/excalidraw'),
    import('react'),
    import('react-dom/client')
  ]);

  const root = ReactDOM.createRoot(container);
  let currentTheme: ExcalidrawTheme = initialTheme;

  const render = (theme: ExcalidrawTheme) => {
    root.render(
      React.createElement(Excalidraw, {
        initialData: scene,
        theme
      })
    );
  };

  render(currentTheme);

  return {
    unmount: () => root.unmount(),
    setTheme: (theme: ExcalidrawTheme) => {
      if (theme === currentTheme) return;
      currentTheme = theme;
      render(theme);
    }
  };
}
