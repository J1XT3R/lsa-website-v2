import { Link, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import Logo from "../assets/LSA-Logo.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faMinus,
  faBars,
  faXmark,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect, useMemo, useCallback } from "react";
import { buildNavLinks } from "../config/navLinks.js";
import { areElectionBoardsPublic } from "../utils/electionAccess.js";
import SiteSearch from "./SiteSearch.jsx";
import "./Navbar.scss";

function normalizeElectionNavKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/_/g, "-");
}

function buildEnabledElectionSlugSet(electionsConfig) {
  const set = new Set();
  const enabled = Array.isArray(electionsConfig?.enabledElectionBoards)
    ? electionsConfig.enabledElectionBoards
    : [];
  const meta = electionsConfig?.electionBoardMeta || {};
  const metaEntries = Object.entries(meta);

  const add = (v) => {
    const key = normalizeElectionNavKey(v);
    if (key) set.add(key);
  };

  const contenders = Array.isArray(electionsConfig?.contenders)
    ? electionsConfig.contenders
    : [];
  contenders.forEach((c) => {
    add(c?.slug);
    add(c?.board);
  });

  enabled.forEach((boardKey) => {
    add(boardKey);
    const match = metaEntries.find(
      ([k]) => k.toLowerCase() === String(boardKey).toLowerCase(),
    );
    if (match) {
      const [, item] = match;
      add(item?.slug);
      add(item?.title);
    }
    const year = String(boardKey).match(/\b(20\d{2})\b/);
    if (year) {
      add(`LSA-${year[1]}`);
      add(`LSA ${year[1]}`);
    }
  });

  return set;
}

function filterElectionSubNav(links, electionsConfig) {
  if (!electionsConfig) return links;

  const allowed = buildEnabledElectionSlugSet(electionsConfig);
  const nextLinks = links.map((link) => {
    if (link.name !== "ELECTIONS") return link;
    const subLinks = Array.isArray(link.subLinks) ? link.subLinks : [];
    const filteredSubLinks =
      allowed.size === 0
        ? subLinks
        : subLinks.filter((s) => {
            const toKey = normalizeElectionNavKey(s?.to);
            const nameKey = normalizeElectionNavKey(s?.name);
            return allowed.has(toKey) || allowed.has(nameKey);
          });
    return { ...link, subLinks: filteredSubLinks };
  });

  if (areElectionBoardsPublic(electionsConfig)) return nextLinks;

  return nextLinks.map((link) => {
    if (link.name !== "ELECTIONS") return link;
    return { ...link, hasDropDown: false, subLinks: [] };
  });
}

function itemHref(parentPath, item) {
  if (!item) return "#";
  if (item.directLink) return item.to;
  if (item.hasDropDown && item.to == null) return null;
  if (!item.to) return null;
  return `${parentPath}/${item.to}`;
}

function NavAnchor({ to, className, children, onClick }) {
  if (!to) return null;
  return (
    <Link className={className} to={to} onClick={onClick}>
      {children}
    </Link>
  );
}

NavAnchor.propTypes = {
  to: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node,
  onClick: PropTypes.func,
};

function NavLogo() {
  return (
    <Link className="nav-logo" to="/">
      <img src={Logo} alt="Lowell Student Association" />
    </Link>
  );
}

function MegaPanel({ parentTo, menu }) {
  const { columns = [], featured, footer = [] } = menu;
  return (
    <div className="mega" role="navigation">
      <div className={`mega__body${featured ? "" : " mega__body--plain"}`}>
        <div className="mega__columns">
          {columns.map((column, index) => (
            <div className="mega__column" key={column.title || index}>
              {column.title ? (
                <p className="mega__title">{column.title}</p>
              ) : null}
              <ul>
                {column.links.map((item) => {
                  const href = itemHref(parentTo, item);
                  return (
                    <li key={`${item.name}-${item.to}`}>
                      <NavAnchor className="mega__link" to={href}>
                        {column.icon ? (
                          <FontAwesomeIcon
                            icon={column.icon}
                            className="mega__glyph"
                          />
                        ) : null}
                        {item.name}
                      </NavAnchor>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        {featured ? (
          <Link className="mega__card" to={featured.to}>
            <img src={featured.image} alt="" />
            <div className="mega__card-body">
              <p>{featured.title}</p>
              <span className="mega__cta">{featured.cta}</span>
            </div>
          </Link>
        ) : null}
      </div>
      {footer.length > 0 ? (
        <div className="mega__footer">
          {footer.map((item) => (
            <NavAnchor
              key={item.name}
              className="mega__footer-btn"
              to={itemHref(parentTo, item)}
            >
              {item.name}
            </NavAnchor>
          ))}
        </div>
      ) : null}
    </div>
  );
}

MegaPanel.propTypes = {
  parentTo: PropTypes.string.isRequired,
  menu: PropTypes.shape({
    columns: PropTypes.array,
    featured: PropTypes.object,
    footer: PropTypes.array,
  }).isRequired,
};

function CompactMenu({ parentTo, subLinks }) {
  return (
    <ul className="compact" role="navigation">
      {subLinks.map((item) => {
        const href = itemHref(parentTo, item);
        return (
          <li key={`${item.name}-${item.to}`}>
            <NavAnchor className="compact__link" to={href}>
              {item.name}
            </NavAnchor>
          </li>
        );
      })}
    </ul>
  );
}

CompactMenu.propTypes = {
  parentTo: PropTypes.string.isRequired,
  subLinks: PropTypes.array.isRequired,
};

function DesktopItem({ link, open, setOpenId }) {
  const label = link.label || link.name;
  const showMenu = open && link.hasDropDown;
  const wide = link.menu?.columns?.length;

  return (
    <div
      className={`nav-item${open ? " is-open" : ""}`}
      onMouseEnter={() => link.hasDropDown && setOpenId(link.id)}
      onMouseLeave={() =>
        setOpenId((id) => (id === link.id ? null : id))
      }
      onFocus={() => link.hasDropDown && setOpenId(link.id)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpenId((id) => (id === link.id ? null : id));
        }
      }}
    >
      <Link
        to={link.to}
        className="nav-item__link"
        aria-expanded={link.hasDropDown ? open : undefined}
      >
        {label}
        {link.hasDropDown ? (
          <FontAwesomeIcon
            icon={open ? faMinus : faPlus}
            className="nav-item__mark"
          />
        ) : null}
      </Link>
      {showMenu && wide ? (
        <MegaPanel parentTo={link.to} menu={link.menu} />
      ) : null}
      {showMenu && !wide && link.subLinks?.length ? (
        <CompactMenu parentTo={link.to} subLinks={link.subLinks} />
      ) : null}
    </div>
  );
}

DesktopItem.propTypes = {
  link: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  setOpenId: PropTypes.func.isRequired,
};

function DrawerNested({ parentTo, subLink }) {
  const [open, setOpen] = useState(false);
  const nested = subLink.subLinks2 || [];
  const href = itemHref(parentTo, subLink);
  const expandable = nested.length > 0;

  return (
    <li className="drawer-sub__item">
      <div className="drawer-sub__row">
        {href ? (
          <NavAnchor className="drawer-sub__link" to={href}>
            {subLink.name}
          </NavAnchor>
        ) : (
          <button
            type="button"
            className="drawer-sub__link"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {subLink.name}
            {expandable ? (
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`drawer-sub__caret${open ? " is-open" : ""}`}
              />
            ) : null}
          </button>
        )}
        {expandable && href ? (
          <button
            type="button"
            className="drawer-sub__toggle"
            aria-expanded={open}
            aria-label={`${open ? "Hide" : "Show"} ${subLink.name}`}
            onClick={() => setOpen((value) => !value)}
          >
            <FontAwesomeIcon
              icon={faChevronDown}
              className={open ? "is-open" : ""}
            />
          </button>
        ) : null}
      </div>
      {expandable && open ? (
        <ul className="drawer-nested">
          {nested.map((item) => (
            <li key={`${item.name}-${item.to}`}>
              <NavAnchor
                className="drawer-nested__link"
                to={itemHref(parentTo, item)}
              >
                {item.name}
              </NavAnchor>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

DrawerNested.propTypes = {
  parentTo: PropTypes.string.isRequired,
  subLink: PropTypes.object.isRequired,
};

function DrawerSection({ link, open, onToggle }) {
  const label = link.label || link.name;
  return (
    <div className="drawer-section">
      <div className="drawer-section__row">
        <Link className="drawer-section__link" to={link.to}>
          {label}
        </Link>
        {link.hasDropDown ? (
          <button
            type="button"
            className="drawer-section__toggle"
            aria-expanded={open}
            aria-label={`${open ? "Hide" : "Show"} ${label}`}
            onClick={onToggle}
          >
            <FontAwesomeIcon
              icon={faChevronDown}
              className={open ? "is-open" : ""}
            />
          </button>
        ) : null}
      </div>
      {open && link.subLinks?.length ? (
        <ul className="drawer-sub">
          {link.subLinks.map((subLink, index) => (
            <DrawerNested
              key={`${link.id}-${index}`}
              parentTo={link.to}
              subLink={subLink}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

DrawerSection.propTypes = {
  link: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
};

export default function Navbar({
  clubData,
  officerData = [],
  cardinalympicsEvents = [],
  electionsEnabled = true,
  electionsConfig = null,
}) {
  const location = useLocation();
  const [hamburgerOpen, setHamburgerOpen] = useState(false);
  const [mobileSectionOpen, setMobileSectionOpen] = useState({});
  const [openId, setOpenId] = useState(null);

  const navLinks = useMemo(() => buildNavLinks(clubData), [clubData]);

  const navLinksFiltered = useMemo(() => {
    const base = electionsEnabled
      ? navLinks
      : navLinks.filter((link) => link.name !== "ELECTIONS");
    return filterElectionSubNav(base, electionsConfig);
  }, [navLinks, electionsEnabled, electionsConfig]);

  const toggleMobileSection = useCallback((id) => {
    setMobileSectionOpen((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  useEffect(() => {
    setHamburgerOpen(false);
    setOpenId(null);
  }, [location]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1000px)");
    const onBreakpoint = () => {
      if (!mq.matches) setHamburgerOpen(false);
      setOpenId(null);
    };
    mq.addEventListener("change", onBreakpoint);
    return () => mq.removeEventListener("change", onBreakpoint);
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    if (hamburgerOpen) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [hamburgerOpen]);

  useEffect(() => {
    if (!hamburgerOpen && openId == null) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setHamburgerOpen(false);
      setOpenId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hamburgerOpen, openId]);

  return (
    <>
      <div
        className={
          location.pathname === "/" ? "ham-offset" : "off-set ham-offset"
        }
      />
      <div className="navbar">
        <div className="nav-links">
          <NavLogo />
          <div className="nav-links__items">
            {navLinksFiltered.map((link) => (
              <DesktopItem
                key={link.id}
                link={link}
                open={openId === link.id}
                setOpenId={setOpenId}
              />
            ))}
          </div>
          <SiteSearch
            placement="nav"
            navLinks={navLinksFiltered}
            clubData={clubData}
            officerData={officerData}
            electionsConfig={electionsConfig}
            cardinalympicsEvents={cardinalympicsEvents}
          />
        </div>
      </div>

      <div className="hamburger-menu">
        <NavLogo />
        <div className="hamburger-menu__end">
          <SiteSearch
            placement="bar"
            navLinks={navLinksFiltered}
            clubData={clubData}
            officerData={officerData}
            electionsConfig={electionsConfig}
            cardinalympicsEvents={cardinalympicsEvents}
          />
          <button
            type="button"
            className="hamburger-button"
            aria-label={hamburgerOpen ? "Close menu" : "Open menu"}
            onClick={() => setHamburgerOpen((open) => !open)}
          >
            <FontAwesomeIcon icon={hamburgerOpen ? faXmark : faBars} />
          </button>
        </div>
      </div>
      {hamburgerOpen ? (
        <div
          className="navbar-drawer-backdrop"
          onClick={() => setHamburgerOpen(false)}
          role="presentation"
        />
      ) : null}
      <div
        className={
          hamburgerOpen
            ? "hamburger-nav hamburger-nav--open"
            : "hamburger-nav hamburger-nav--closed"
        }
      >
        <button
          type="button"
          className="hamburger-button2"
          aria-label="Close menu"
          onClick={() => setHamburgerOpen(false)}
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
        {navLinksFiltered.map((link) => (
          <DrawerSection
            key={link.id}
            link={link}
            open={!!mobileSectionOpen[link.id]}
            onToggle={() => toggleMobileSection(link.id)}
          />
        ))}
      </div>
    </>
  );
}

Navbar.propTypes = {
  clubData: PropTypes.arrayOf(
    PropTypes.shape({
      Name: PropTypes.string.isRequired,
      Category: PropTypes.string.isRequired,
    }),
  ),
  officerData: PropTypes.array,
  cardinalympicsEvents: PropTypes.array,
  electionsEnabled: PropTypes.bool,
  electionsConfig: PropTypes.object,
};
