"use client";

import type {
  ComponentProps,
  MouseEvent,
} from "react";
import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";

type HashLinkProps = Omit<
  ComponentProps<typeof Link>,
  "href"
> & {
  href: string;
};

/**
 * Link que también funciona con anclas de la página actual
 * ("/#contacto" estando en "/").
 *
 * El Link de next-view-transitions arma mal la dirección
 * cuando se vuelve a tocar un ancla que ya está en la URL
 * ("/#contacto#contacto") y la página no se mueve. Si el
 * destino está en esta misma página, hacemos el scroll acá;
 * si está en otra, navega como siempre.
 */
export function HashLink({
  href,
  onClick,
  ...props
}: HashLinkProps) {
  const pathname = usePathname();

  const handleClick = (
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const [path, hash] = href.split("#");

    if (!hash || (path && path !== pathname)) {
      return;
    }

    const target = document.getElementById(hash);

    if (!target) {
      return;
    }

    event.preventDefault();

    if (window.location.hash !== `#${hash}`) {
      window.history.pushState(
        null,
        "",
        `${pathname}#${hash}`,
      );
    }

    // Un frame después, para que el menú móvil ya se haya
    // cerrado y la página pueda volver a scrollear.
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ block: "start" });
    });
  };

  return (
    <Link
      {...props}
      href={href}
      onClick={handleClick}
    />
  );
}
