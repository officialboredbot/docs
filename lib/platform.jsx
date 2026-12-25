import { BiLogoVenmo } from "react-icons/bi";
import { FaBuildingColumns } from "react-icons/fa6";
import {
  SiApple, SiBitcoin, SiBluesky, SiCashapp, SiKick, SiPaypal, SiPinterest,
  SiReddit, SiRevolut, SiSoundcloud, SiStripe, SiThreads, SiTwitch, SiX, SiYoutube
} from "react-icons/si";

const marks = {
  Venmo: [BiLogoVenmo, "#008cff"],
  Crypto: [SiBitcoin, "#f7931a"],
  "Cash App": [SiCashapp, "#00d632"],
  PayPal: [SiPaypal, "#3fa0ef"],
  Revolut: [SiRevolut, "#0075eb"],
  "Apple Pay": [SiApple],
  "Bank Transfer": [FaBuildingColumns],
  Stripe: [SiStripe, "#635bff"],
  Twitch: [SiTwitch, "#9856ff"],
  Kick: [SiKick, "#53fc18"],
  Bluesky: [SiBluesky, "#1685ff"],
  YouTube: [SiYoutube, "#ff0033"],
  SoundCloud: [SiSoundcloud, "#ff5500"],
  Reddit: [SiReddit, "#ff4500"],
  X: [SiX],
  Threads: [SiThreads],
  Pinterest: [SiPinterest, "#e60023"]
};

// Use the bot's artwork for multicolor marks and services missing from the icon set.
const artwork = {
  Instagram: "instagram.png",
  TikTok: "tiktok.png",
  Streamable: "streamable.png",
  Medal: "medal.png",
  Solana: "sol.svg",
  Litecoin: "ltc.svg",
  "Tether USD": "usdt.svg",
  Bitcoin: "btc.svg",
  Ethereum: "eth.svg"
};

export function Platform({ children }) {
  if (typeof children !== "string") return children;
  const [Icon, color] = Object.hasOwn(marks, children) ? marks[children] : [];
  const file = Object.hasOwn(artwork, children) && artwork[children];
  if (!Icon && !file) return children;

  return (
    <span className="platform-label">
      <span className="platform-mark" data-platform={children} aria-hidden="true">
        {Icon
          ? <Icon color={color} focusable="false" />
          : <img src={`/platforms/${file}`} alt="" width="20" height="20" />}
      </span>
      {children}
    </span>
  );
}
