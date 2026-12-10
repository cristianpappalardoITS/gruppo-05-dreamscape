
/**
 * Pulsante principale delle pagine di accesso.
 * @param {object} props - le proprietà del componente
 * @param {React.ReactNode} props.children - il contenuto
 * @returns {JSX.Element}
 */
const LoginButton = ({ children, ...props }) => {
  return (
    <button className="btn-primary" {...props}>
      {children}
    </button>
  );
};

export default LoginButton;
