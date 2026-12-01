import studentBanner from "../assets/student-banner.jpg";
import {
  faBook,
  faCheckToSlot,
  faThumbTack,
  faUser,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";

/** Map sheet "Category" values to submenu labels (order = display order). */
const CLUB_CATEGORY_MENU = [
  { label: "Sports", category: "Sports" },
  {
    label: "Volunteer and Public Service Clubs",
    category: "Volunteer and Public Service",
  },
  { label: "STEM Clubs", category: "STEM" },
  { label: "Culture and Religion Clubs", category: "Culture/Religion" },
  {
    label: "Entrepreneurship & Finance Clubs",
    category: "Business",
  },
  { label: "Food and Crafts Clubs", category: "Food and Crafts" },
  { label: "Game and Fantasy Clubs", category: "Game and Fantasy" },
  {
    label: "Literature and Media Clubs",
    category: "Literature and Media Clubs",
  },
  {
    label: "Politics and Public Speaking Clubs",
    category: "Politics",
  },
  {
    label: "Visual and Performing Arts Club",
    category: "VPA",
  },
  {
    label: "Health and Environment Clubs",
    category: "Health & Environment",
  },
];

const ABOUT_BOARDS = [
  { name: "2026-27 Student Body Council", to: "SBC" },
  { name: "2027 Senior Board", to: "Senior Board" },
  { name: "2028 Junior Board", to: "Junior Board" },
  { name: "2029 Sophomore Board", to: "Sophomore Board" },
  { name: "2030 Freshman Board", to: "Freshman Board" },
];

const ABOUT_COMMITTEES = [
  { name: "Spirit Committees", to: "Spirit Committee" },
  { name: "2027 Senior Prom Committee", to: "2027 Senior Prom Committee" },
  { name: "2028 Junior Prom Committee", to: "2028 Junior Prom Committee" },
  { name: "2027 Senior Boat Committee", to: "2027 Senior Boat Committee" },
  { name: "2028 Junior Escape Committee", to: "2028 Junior Escape Committee" },
];

const ABOUT_DOCS = [
  { name: "Charter of the LSA", to: "Charter" },
  { name: "Director of Student Activities", to: "DSA" },
];

const ORG_LINKS = [
  {
    name: "The Lowell (Journalism)",
    to: "https://thelowell.org/",
    directLink: true,
  },
  { name: "VIDEO LOWELL", to: "VideoLowell" },
  { name: "CSF Tutoring", to: "Csf" },
  { name: "JROTC", to: "Jrotc" },
  { name: "Peer Resources", to: "PeerResources" },
  { name: "Mock Trial", to: "MockTrial" },
  { name: "Forensic Society (Speech & Debate)", to: "Forensic" },
  { name: "Science Research Program", to: "Lsrp" },
  { name: "CardinalBotics", to: "CardinalBotics" },
  { name: "Shield and Scroll", to: "ShieldAndScroll" },
  { name: "Lowell Song", to: "Song" },
  { name: "Student Advisory Council", to: "Sac" },
];

function clubsInCategory(clubData, category) {
  return clubData
    .filter((club) => club.Category === category)
    .map((c) => ({ name: c.Name, to: c.Name }));
}

function splitInto(items, count) {
  const size = Math.ceil(items.length / count);
  const columns = [];
  for (let i = 0; i < items.length; i += size) {
    columns.push(items.slice(i, i + size));
  }
  return columns;
}

/**
 * Add or edit entries here. Desktop mega menus read `menu.columns`.
 * Mobile and search keep the flat `subLinks` / `subLinks2` list.
 * `name` stays stable for election filtering and search.
 *
 * @param {Array<{ Name: string, Category: string }>} clubData
 */
export function buildNavLinks(clubData = []) {
  const clubColumns = CLUB_CATEGORY_MENU.map(({ label, category }) => ({
    title: label,
    icon: faUsers,
    links: clubsInCategory(clubData, category),
  })).filter((column) => column.links.length > 0);

  return [
    {
      id: 1,
      name: "HOME",
      label: "Home",
      to: "/",
    },
    {
      id: 2,
      name: "ABOUT LSA",
      label: "About LSA",
      to: "/LSA",
      icon: faBook,
      hasDropDown: true,
      subLinks: [
        ...ABOUT_BOARDS,
        {
          name: "Committees",
          hasDropDown: true,
          to: "Commitees",
          subLinks2: ABOUT_COMMITTEES,
        },
        ...ABOUT_DOCS,
      ],
      menu: {
        columns: [
          { title: "Boards", icon: faUsers, links: ABOUT_BOARDS },
          { title: "Committees", icon: faThumbTack, links: ABOUT_COMMITTEES },
          { title: "About", icon: faBook, links: ABOUT_DOCS },
        ],
      },
    },
    {
      id: 3,
      name: "ORGANIZATIONS",
      label: "Organizations",
      to: "/Organizations",
      icon: faUser,
      hasDropDown: true,
      subLinks: ORG_LINKS,
      menu: {
        columns: splitInto(ORG_LINKS, 3).map((links) => ({
          icon: faUser,
          links,
        })),
        featured: {
          image: studentBanner,
          title: "Student groups that publish, compete, and lead on campus.",
          to: "/Organizations",
          cta: "See all",
        },
        footer: [
          { name: "All organizations", to: "/Organizations", directLink: true },
        ],
      },
    },
    {
      id: 4,
      name: "CLUBS",
      label: "Clubs",
      to: "/Clubs",
      icon: faUsers,
      hasDropDown: true,
      subLinks: [
        { name: "Club Resources", to: "ClubResources" },
        ...CLUB_CATEGORY_MENU.map(({ label, category }) => ({
          name: label,
          hasDropDown: true,
          subLinks2: clubsInCategory(clubData, category),
        })).filter((item) => item.subLinks2.length > 0),
      ],
      menu: {
        columns: clubColumns,
        featured: {
          image: studentBanner,
          title: "Find a club by interest, from sports to STEM.",
          to: "/Clubs",
          cta: "Browse clubs",
        },
        footer: [
          { name: "Browse all clubs", to: "/Clubs", directLink: true },
          {
            name: "Club resources",
            to: "/Clubs/ClubResources",
            directLink: true,
          },
        ],
      },
    },
    {
      id: 5,
      name: "ELECTIONS",
      label: "Elections",
      to: "/Elections",
      icon: faCheckToSlot,
      hasDropDown: true,
      subLinks: [
        { name: "SBC", to: "SBC" },
        { name: "LSA 2027", to: "LSA-2027" },
        { name: "LSA 2028", to: "LSA-2028" },
        { name: "LSA 2029", to: "LSA-2029" },
        { name: "LSA 2030", to: "LSA-2030" },
      ],
    },
    {
      id: 6,
      name: "RESOURCES",
      label: "Resources",
      to: "/Resources",
      icon: faThumbTack,
      hasDropDown: true,
      subLinks: [
        { name: "Lowell Wellness Center", to: "Wellness" },
        { name: "Title IX Support", to: "TitleIX" },
      ],
    },
    {
      id: 7,
      name: "CARDINALYMPICS",
      label: "Cardinalympics",
      to: "/Cardinalympics",
    },
    {
      id: 8,
      name: "MORE",
      label: "More",
      to: "/More",
      hasDropDown: true,
      subLinks: [
        { name: "Events", to: "/Events", directLink: true },
        { name: "Archives", to: "/Archives", directLink: true },
        { name: "Freshmen Corner", to: "/FreshmenCorner", directLink: true },
      ],
    },
  ];
}
