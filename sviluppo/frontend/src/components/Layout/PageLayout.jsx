import HomeHeader from "../home/HomeHeader.jsx";
import HomeFooter from "../home/HomeFooter.jsx";
import "./PageLayout.css";

export default function PageLayout({
  compactHeader = false,
  mainClassName = "",
  children,
}) {
  return (
    <div className="page-layout">
      <HomeHeader compact={compactHeader} />
      <main className={`page-layout__main ${mainClassName}`.trim()}>
        {children}
      </main>
      <HomeFooter />
    </div>
  );
}
