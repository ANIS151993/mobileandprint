/**
 * Every photo on the site, where it came from and its licence. The repair
 * photos were supplied by the shop; the rest are free-licence photos (CC0 /
 * public domain, the Unsplash Licence or the Pexels Licence) that allow
 * commercial use without permission. Credits are listed on /credits/.
 */

const P = "/images/photos";

export interface Photo {
  src: string;
  sm: string;
  alt: string;
  credit: string;
  source: string;
  license: string;
  url?: string;
}

const photo = (key: string, alt: string, credit: string, source: string, license: string, url?: string): Photo => ({
  src: `${P}/${key}.webp`,
  sm: `${P}/${key}-sm.webp`,
  alt,
  credit,
  source,
  license,
  url,
});

const SHOP = ["Mobile & Print", "Supplied by the shop", "Used with permission"] as const;

export const PHOTOS = {
  repairBench: photo("repair-bench", "Technician working on an opened smartphone on a repair mat", ...SHOP),
  repairBoard: photo("repair-board", "Tweezers lifting a connector on a phone's logic board", ...SHOP),
  repairSolder: photo("repair-solder", "Close-up of precision work on a phone circuit board", ...SHOP),
  repairIphone: photo("repair-iphone", "iPhone opened up for a screen replacement", ...SHOP),
  repairTools: photo("repair-tools", "Screwdriver work on a phone with the screen removed", ...SHOP),

  printCopier: photo("print-copier", "Customer making copies on a multifunction copier", "Mikhail Nilov", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/9301887/"),
  printPrinting: photo("print-printing", "Pages being printed on an office printer", "George Milton", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/7014408/"),
  printPrinter: photo("print-printer", "Colour laser printer", "Mahrous Houses", "Unsplash", "Unsplash Licence", "https://unsplash.com/photos/5AoOejjRUrA"),
  printWide: photo("print-wide", "Large-format printer printing a colourful banner", "Geri Sakti", "Unsplash", "Unsplash Licence", "https://unsplash.com/photos/CYrYxz-uvE4"),
  printSwatch: photo("print-swatch", "Fan of colour swatches", "Mika Baumeister", "Unsplash", "Unsplash Licence", "https://unsplash.com/photos/PtabTe6iJ_8"),
  printCards: photo("print-cards", "Blank business cards on a wooden table", "grey wight", "Unsplash", "Unsplash Licence", "https://unsplash.com/photos/YREw6bUXAT8"),
  printPaper: photo("print-paper", "Shelves of coloured paper", "Kosart Studio", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/34649157/"),

  officeFlatlay: photo("office-flatlay", "Sticky notes, pens, markers and a stapler on a desk", "Pavel Danilyuk", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/6340707/"),
  officeNotes: photo("office-notes", "Sticky notes and highlighters", "N. Voitkevich", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/5554657/"),
  officeClips: photo("office-clips", "Colourful paper clips", "Snapwire", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/404320/"),
  accBright: photo("acc-bright", "Smartphone with earbuds, a charger and a cable", "Martin Engel", "Unsplash", "Unsplash Licence", "https://unsplash.com/photos/44zXCbDd2WQ"),
  accCases: photo("acc-cases", "Phone cases and a MagSafe battery pack", "Kamil Switalski", "Unsplash", "Unsplash Licence", "https://unsplash.com/photos/5Gm4pwlyoYg"),

  cafePour: photo("cafe-pour", "Barista pouring latte art", "Kim Sanso", "Wikimedia Commons", "CC0", "https://commons.wikimedia.org/wiki/File:Latte_art_3.jpg"),
  cafeLatte: photo("cafe-latte", "Latte with a leaf pattern", "Kim Sanso", "Wikimedia Commons", "CC0", "https://commons.wikimedia.org/wiki/File:Latte_art_4.jpg"),
  cafeCappuccino: photo("cafe-cappuccino", "Cappuccino with cookies", "Deepak-nsk", "Wikimedia Commons", "CC0", "https://commons.wikimedia.org/wiki/File:Cappuccino,_cookies,_flowers_in_glass.jpg"),
  cafeIced: photo("cafe-iced", "Iced coffee in a tall glass", "Linda Xu", "Wikimedia Commons", "CC0", "https://commons.wikimedia.org/wiki/File:The_Coffee_life_(Unsplash).jpg"),
  cafeColdbrew: photo("cafe-coldbrew", "Cold brew over ice", "Roland Tanglao", "Wikimedia Commons", "CC0", "https://commons.wikimedia.org/wiki/File:Iced_cold_brew_coffee.jpg"),
  cafeEspresso: photo("cafe-espresso", "Espresso in a white cup", "Berthold Werner", "Wikimedia Commons", "Public domain", "https://commons.wikimedia.org/wiki/File:Espresso_BW_1.jpg"),
  cafeInterior: photo("cafe-interior", "Customers at a coffee counter", "Jazmin Quaynor", "Wikimedia Commons", "CC0", "https://commons.wikimedia.org/wiki/File:Two_men_at_coffee_shop_counter_(Unsplash).jpg"),
  cafeCounter: photo("cafe-counter", "Espresso machine and cups on a coffee bar", "Yusuf Kaya", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/20117299/"),
  cafeMachine: photo("cafe-machine", "Espresso machine in a coffee shop", "Pavel Danilyuk", "Pexels", "Pexels Licence", "https://www.pexels.com/photo/6612572/"),
} satisfies Record<string, Photo>;

export const REPAIR_PHOTOS = [PHOTOS.repairBench, PHOTOS.repairIphone, PHOTOS.repairBoard, PHOTOS.repairTools, PHOTOS.repairSolder];

/** Short labels for the repair photos, in REPAIR_PHOTOS order. */
export const REPAIR_CAPTIONS = ["On the repair bench", "Screen replacement", "Board connectors", "Precision tools", "Detail work"];
