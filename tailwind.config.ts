import type { Config } from "tailwindcss";

/** Colours taken from the Mobile & Print logo and shop posters. */
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    // Breakpoints in em, not px: they follow the visitor's own text size, so a
    // larger browser font or zoom switches to the roomier layout instead of
    // squeezing text. At the default 16px these equal 640/768/1024/1280/1536.
    screens: { sm: "40em", md: "48em", lg: "64em", xl: "80em", "2xl": "96em" },
    extend: {
      colors: {
        brand: {
          blue: "#1B47A0",
          sky: "#3B82F6",
          navy: "#0A1633",
          ink: "#0F1E45",
          red: "#E5252A",
          orange: "#F26B1D",
          yellow: "#FDB913",
          cream: "#FFF8EC",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,.06), 0 20px 60px -20px rgba(27,71,160,.55)",
        card: "0 1px 2px rgba(10,22,51,.06), 0 12px 32px -12px rgba(10,22,51,.18)",
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        spinslow: { to: { transform: "rotate(360deg)" } },
        shine: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        kenburns: { from: { transform: "scale(1.04) translate3d(0,0,0)" }, to: { transform: "scale(1.16) translate3d(-2%,-1%,0)" } },
      },
      animation: {
        marquee: "marquee 38s linear infinite",
        floaty: "floaty 6s ease-in-out infinite",
        spinslow: "spinslow 18s linear infinite",
        shine: "shine 6s linear infinite",
        kenburns: "kenburns 24s ease-in-out infinite alternate",
      },
    },
  },
  plugins: [],
} satisfies Config;
