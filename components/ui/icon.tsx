import AccountCircle from "@mui/icons-material/AccountCircle";
import ArrowBack from "@mui/icons-material/ArrowBack";
import ChevronRight from "@mui/icons-material/ChevronRight";
import ConfirmationNumber from "@mui/icons-material/ConfirmationNumber";
import Close from "@mui/icons-material/Close";
import CreditCard from "@mui/icons-material/CreditCard";
import Delete from "@mui/icons-material/Delete";
import Directions from "@mui/icons-material/Directions";
import DirectionsBus from "@mui/icons-material/DirectionsBus";
import History from "@mui/icons-material/History";
import Home from "@mui/icons-material/Home";
import Info from "@mui/icons-material/Info";
import Notifications from "@mui/icons-material/Notifications";
import Star from "@mui/icons-material/Star";
import StarBorder from "@mui/icons-material/StarBorder";
import SwapVert from "@mui/icons-material/SwapVert";
import Train from "@mui/icons-material/Train";

const icons = {
  account: AccountCircle,
  back: ArrowBack,
  bus: DirectionsBus,
  card: CreditCard,
  close: Close,
  delete: Delete,
  forward: ChevronRight,
  history: History,
  home: Home,
  info: Info,
  notifications: Notifications,
  plan: Directions,
  rail: Train,
  save: StarBorder,
  saved: Star,
  swap: SwapVert,
  tickets: ConfirmationNumber,
} as const;

export type IconName = keyof typeof icons;

/** Always decorative. The text or label beside it carries the meaning. */
export function Icon({ name }: { name: IconName }) {
  const Glyph = icons[name];
  return <Glyph aria-hidden />;
}
