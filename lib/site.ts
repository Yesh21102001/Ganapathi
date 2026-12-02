// Static storefront content. Fill in the empty strings to show them on the site;
// anything left empty is simply not rendered.
export const site = {
  name: "Ganapati Vastram",
  tagline: "Clothing and home textiles for the whole family",
  // Announcement bar above the header; messages fade from one to the next. Empty list = hidden.
  announcements: [
    "Clothing & home textiles for the whole family",
    "Sarees, kids wear, bedsheets, bath towels and more",
    "Order or enquire on WhatsApp: +91 9030000088",
  ],
  address: "",
  phone: "+91 9030000088",
  whatsapp: "919030000088", // country code + number, digits only
  email: "ganapatiindustries23@gmail.com",
  social: {
    facebook: "https://www.facebook.com/ganapatiindustriesfactoryoutlet/",
    instagram: "https://www.instagram.com/ganapatiindustriesfo",
    youtube: "https://www.youtube.com/@ganapatiindustries5862",
  }, // profile URLs; empty = icon hidden
  trust: {
    shipping: "[Shipping promise]",
    returns: "[Returns policy]",
    payment: "[Payment options]",
    support: "[Customer support contact]",
  },
};

// Collections that should lead the navigation when they exist in Shopify.
// Everything else Shopify returns follows in its own order.
export const priorityHandles = ["women", "school-uniform", "home-essentials"];

// Shopify collections shown as chips in the Home Essentials banner, in this order.
// `handle` is the Shopify collection handle; `label` is what the chip says.
export const homeCollections = [
  { label: "Bedsheets", handle: "bedsheets" },
  { label: "Pillows & Covers", handle: "pillows-covers" },
  { label: "Sofa Covers", handle: "sofa-covers" },
  { label: "Diwan Set Covers", handle: "diwan-sets" },
  { label: "Door Curtains", handle: "door-curtains" },
  { label: "Carpets", handle: "carpets" },
  { label: "Doormats", handle: "doormats" },
  { label: "Bath Towels", handle: "bath-towels" },
  { label: "Fridge Covers", handle: "fridge-covers" },
  { label: "Dining Covers", handle: "dining-covers" },
];

// Local images for the "Shop by collection" cards, keyed by collection handle.
// These take priority over the image set on the collection in Shopify.
export const collectionImages: Record<string, string> = {
  women: "/images/Elegant Teal Saree Portrait.png",
  men: "/images/men-collection.png",
  kids: "/images/kids-collection.png",
  "home-essentials": "/images/home-essentials-collection.png",
  "school-uniform": "/images/uniforms-kids-pair.png",
};

// The "Shop by collection" cards: only these collections, with these titles.
export const shopByCollection = [
  { handle: "women", title: "Women's Wear" },
  { handle: "school-uniform", title: "Uniforms" },
  { handle: "home-essentials", title: "Home Essentials" },
];

// Titles for the top-level categories on the Collections pages (tabs and breadcrumbs).
// Separate from `shopByCollection`, which only controls the home page cards.
export const categoryTabs = [
  { handle: "women", title: "Women's Wear" },
  { handle: "men", title: "Men's Wear" },
  { handle: "kids", title: "Kids Wear" },
  { handle: "home-essentials", title: "Home Essentials" },
];

// Category tree for the Collections pages. Shopify collections are flat, so the grouping lives here.
// A node with `children` opens a page of sub-category cards; a node without opens its products.
// Handles are Shopify collection handles; the card title is the collection's title in Shopify.
export type CategoryNode = { handle: string; children?: CategoryNode[] };
const leaves = (...handles: string[]): CategoryNode[] => handles.map((handle) => ({ handle }));

export const categoryTree: CategoryNode[] = [
  // Women and Men follow the store's own main menu in Shopify.
  {
    handle: "women",
    children: [
      { handle: "traditional-wear", children: leaves("sarees", "lehengas", "readymade-blouses", "dupattas", "kurta-sets", "leggings", "plazzos") },
      { handle: "western-wear", children: leaves("dresses", "tops", "women-jeans", "women-t-shirts", "women-sweaters", "frocks") },
      { handle: "lingerie-nightwear", children: leaves("women-nightwear", "women-shorts", "bras", "petticoats", "briefs") },
      { handle: "clothing-materials", children: leaves("unstitched-dress-material", "unstitched-blouse-pieces") },
      { handle: "accessories", children: leaves("handbags") },
    ],
  },
  {
    handle: "men",
    children: [
      { handle: "top-wear", children: leaves("t-shirts", "casual-shirts", "formal-shirts", "ramraj-shirts", "sweatshirts-sweaters", "jacketsdenim-rain") },
      { handle: "bottom-wear", children: leaves("jeans", "casual-trousers", "formal-trousers", "track-pants-joggers", "mens-shorts") },
      { handle: "traditional-wear-1", children: leaves("kurtas", "dhotis", "south-indian-dress") },
      { handle: "innerwear-sleepwear", children: leaves("briefs-trunks", "boxers", "vests", "sleepwear") },
      { handle: "sports-accessories", children: leaves("mens-active-t-shirts", "mens-swimwear", "socks", "caps", "fabric") },
    ],
  },
  {
    handle: "kids",
    children: [
      {
        handle: "girls",
        children: leaves(
          "girls-frocks", "girls-party-wear-dresses", "kids-lehengas", "girls-t-shirts", "girls-clothing-sets",
          "kids-skirts-and-shorts", "girls-night-wear", "girls-jacket-sweaters-sweatshirts", "girls-innerwear"
        ),
      },
      {
        handle: "boys",
        children: leaves(
          "kids-shirts", "kids-jeans", "boys-t-shirts", "boys-clothing-sets", "boys-trousers", "boys-shorts",
          "boys-night-wear", "boys-trackpants-and-joggers", "boys-jacket-sweater-sweatshirts", "boys-innerwear",
          "boys-swimsuits"
        ),
      },
      ...leaves("infants", "infant-care", "kids-ethnic-wear", "kids-raincoats", "activity-toys", "toys-games"),
    ],
  },
  {
    handle: "home-essentials",
    children: [
      {
        handle: "bedroom",
        children: leaves("bedsheets", "bedding-sets", "blankets-quilts-dohars", "pillows-covers", "bed-covers", "mattress-protectors"),
      },
      {
        handle: "living-room",
        children: leaves("sofa-covers", "diwan-sets", "chair-pads-covers", "door-curtains", "carpets", "doormats", "floor-mats-dhurries"),
      },
      {
        handle: "bath",
        children: leaves("bath-towels", "hand-face-towels", "towel-sets", "bath-robes", "shower-curtains", "bath-accessories"),
      },
      {
        handle: "kitchen-decor",
        children: leaves("fridge-covers", "dining-covers", "candles", "wallpapers"),
      },
    ],
  },
];

/** Path from a top-level category down to `handle` (inclusive), or null if the handle is not in the tree. */
export function categoryPath(handle: string, nodes: CategoryNode[] = categoryTree): CategoryNode[] | null {
  for (const node of nodes) {
    if (node.handle === handle) return [node];
    const inner = node.children && categoryPath(handle, node.children);
    if (inner) return [node, ...inner];
  }
  return null;
}

// Scrolling ticker under the home page hero. Replace with real offers (e.g. "Free shipping above Rs. 999") when you have them.
export const marqueeMessages = [
  "Sarees & Lehengas",
  "Men's Shirts & Kurtas",
  "Kids Wear",
  "Bedsheets & Home Textiles",
  "Clothing for the Whole Family",
];

export type NavLink = { label: string; href: string };
/** A column in a header dropdown: an optional heading (itself a link) over a list of links. */
export type NavGroup = { label?: string; href?: string; links: NavLink[] };
export type NavItem = { href: string; label: string; groups?: NavGroup[] };

// Header navigation, in this order. `titles` maps collection handle -> title (from Shopify),
// used to label the dropdown links built from `categoryTree`.
export function buildNav(titles: Map<string, string>): NavItem[] {
  const link = (handle: string): NavLink[] => {
    const label = titles.get(handle);
    return label ? [{ label, href: `/collections/${handle}` }] : [];
  };
  const dropdown = (handle: string): NavGroup[] => {
    const node = categoryTree.find((n) => n.handle === handle);
    const children = node?.children ?? [];
    const nested = children.filter((c) => c.children);
    const plain = children.filter((c) => !c.children).flatMap((c) => link(c.handle));
    const groups: NavGroup[] = [];
    // Groups with their own sub-categories first, loose links last.
    for (const c of nested) {
      const links = c.children!.flatMap((g) => link(g.handle));
      if (links.length) groups.push({ label: titles.get(c.handle), href: `/collections/${c.handle}`, links });
    }
    if (plain.length) groups.push({ label: nested.length ? "More" : undefined, links: plain });
    return groups;
  };
  const top = (handle: string, label: string): NavItem => ({
    href: `/collections/${handle}`,
    label,
    groups: dropdown(handle),
  });

  return [
    { href: "/", label: "Home" },
    { href: "/collections/new-arrivals", label: "New Arrivals" },
    top("women", "Women"),
    // Shown once a "school-uniform" collection exists in Shopify.
    ...(titles.has("school-uniform") ? [top("school-uniform", "Uniforms")] : []),
    top("home-essentials", "Home Essentials"),
  ];
}

// Shopify collections shown in the "For kids" section, in this order.
export const kids = [
  { label: "Frocks", handle: "girls-frocks" },
  { label: "Lehengas", handle: "kids-lehengas" },
  { label: "Shirts (Boys)", handle: "kids-shirts" },
  { label: "Jeans (Boys)", handle: "kids-jeans" },
];

// Local images for the "For kids" tiles, keyed by collection handle (override the Shopify image).
export const kidsImages: Record<string, string> = {
  "girls-frocks": "/images/kids-frocks.png",
  "kids-lehengas": "/images/kids-lehengas.png",
  "kids-shirts": "/images/kids-shirts.png",
  "kids-jeans": "/images/kids-jeans.png",
};

// Customer reviews shown on the home page. Shopify's Storefront API does not expose
// reviews, so these are sample reviews; replace them with real customer quotes.
// Add as many as you like; they scroll in a slider. Set to [] to hide the section.
export const reviews = [
  { name: "Lakshmi Reddy", location: "Hyderabad", rating: 5, text: "Ordered sarees and kurtis in bulk for my boutique. The fabric quality is excellent and every piece matched the samples. Delivery was on time too." },
  { name: "Rajesh Agarwal", location: "Surat", rating: 5, text: "Good range of men's shirts at fair wholesale rates. Stitching is neat and sizes were consistent across the whole lot. Will reorder." },
  { name: "Priya Nair", location: "Kochi", rating: 5, text: "The kids' frocks and lehengas sold out within two weeks in my store. Lovely colours and the cotton is soft, which parents really notice." },
  { name: "Mohammed Irfan", location: "Bengaluru", rating: 4, text: "Bedsheets and towels were well packed and the prints are great. Responded quickly on WhatsApp with pricing and availability." },
  { name: "Sunita Sharma", location: "Jaipur", rating: 5, text: "Festive lehengas arrived just before the wedding season and customers loved them. Honest pricing and no hidden surprises." },
  { name: "Venkat Rao", location: "Vijayawada", rating: 5, text: "We have been buying from Ganapati Industries for a year now. Reliable quality, quick dispatch, and they are easy to talk to directly." },
  { name: "Anita Deshmukh", location: "Pune", rating: 4, text: "Nice collection of cotton and silk cotton sarees. A few designs took a little longer to arrive, but the quality made up for it." },
  { name: "Karthik Subramanian", location: "Chennai", rating: 5, text: "Stocked my new store with men's and kids' wear from one supplier. Saved a lot of effort, and the bulk pricing was very reasonable." },
];
