import { Link, type LinkProps } from "react-router-dom";
import { buttonClass, type ButtonVariant } from "./buttonVariants";

type ButtonLinkProps = LinkProps & {
  variant?: ButtonVariant;
};

/**
 * Enlace con aspecto de botón. Úsalo en lugar de `<Link><Button/></Link>`:
 * un botón dentro de un enlace no es HTML válido y crea dos paradas de tabulación.
 */
export function ButtonLink({ variant = "primary", className = "", ...props }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, `no-underline ${className}`)} {...props} />;
}
