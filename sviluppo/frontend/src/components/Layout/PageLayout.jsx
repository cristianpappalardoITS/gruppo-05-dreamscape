import HomeHeader from "../home/HomeHeader.jsx";
import HomeFooter from "../home/HomeFooter.jsx";
import "./PageLayout.css";

/**
 * Cornice delle pagine: intestazione, contenuto e piè di pagina.
 * @param {object} props - le proprietà del componente
 * @param {boolean} [props.compactHeader=false] - true per l'intestazione ridotta
 * @param {string} [props.mainClassName=''] - altre classi CSS del contenuto
 * @param {React.ReactNode} props.children - il contenuto
 * @returns {JSX.Element}
 */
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
