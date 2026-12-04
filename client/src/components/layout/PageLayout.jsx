import './PageLayout.css';

export default function PageLayout({ sidebar, children }) {
  return (
    <div className="page-layout">
      {sidebar && sidebar}
      <main className="page-main">
        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
}
