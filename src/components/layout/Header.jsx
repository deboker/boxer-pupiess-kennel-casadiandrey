import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { routeMetadata, notFoundMetadata } from "../../seo/routes.js";
import Logo from "../../assets/CASADIANDREY-logo.svg";
import LogoWhite from "../../assets/CASADIANDREYWHITE-logo.svg";
import { kennelInfo } from "../../data/kennel";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Our Boxers", to: "/our-boxers" },
  { label: "Litters", to: "/litters" },
  { label: "Puppies", to: "/puppies" },
  { label: "Gallery", to: "/gallery" },
  { label: "About", to: "/about" },
  { label: "Boxer Art", to: "/boxer-art" },
  { label: "Contact", to: "/contact" },
];

export default function Header({ isHome }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const toggleRef = useRef(null);
  const headerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const media = window.matchMedia("(max-width: 980px)");
    const resetMenu = () => setIsMenuOpen(false);
    media.addEventListener("change", resetMenu);
    return () => media.removeEventListener("change", resetMenu);
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const measure = () => {
      document.documentElement.style.setProperty(
        "--header-clearance", `${header.getBoundingClientRect().height + 16}px`,
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    measure();
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--header-clearance");
    };
  }, []);

  useEffect(() => {
    const closeOnNavigation = () => setIsMenuOpen(false);
    closeOnNavigation();
  }, [location.key]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("nav-open", isMenuOpen);
    return () => document.body.classList.remove("nav-open");
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);
  const logoSrc = isHome && !isScrolled && !isMenuOpen ? LogoWhite : Logo;

  return (
    <header
      ref={headerRef}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsMenuOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          setIsMenuOpen(false);
          toggleRef.current?.focus();
        }
      }}
      className={`site-header ${isHome ? "site-header--home" : ""} ${
        isScrolled || isMenuOpen ? "site-header--solid" : ""
      }`}
    >
      <div className="site-header__inner">
        <Link className="brand" to="/" onClick={closeMenu}>
          <img src={logoSrc} alt="Casa di Andrey Kennel Logo" />
          <span>
            <strong>{kennelInfo.displayName}</strong>
            <small>German Boxer Kennel</small>
          </span>
        </Link>

        <button
          ref={toggleRef}
          className={`menu-toggle ${isMenuOpen ? "menu-toggle--open" : ""}`}
          type="button"
          aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMenuOpen}
          aria-controls="site-navigation"
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <span />
          <span />
        </button>

        <nav
          className={`site-nav ${isMenuOpen ? "site-nav--open" : ""}`}
          id="site-navigation"
          aria-label="Primary navigation"
        >
          {navigation.map((item) => (
            <NavLink
              className={({ isActive }) =>
                isActive ? "site-nav__link site-nav__link--active" : "site-nav__link"
              }
              to={item.to}
              onClick={closeMenu}
              key={item.to}
              caseSensitive
              end={item.to === "/" || routeMetadata(location.pathname) === notFoundMetadata}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
