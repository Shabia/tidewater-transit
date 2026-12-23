import AccountCircle from "@mui/icons-material/AccountCircle";
import ArrowBack from "@mui/icons-material/ArrowBack";
import ChevronRight from "@mui/icons-material/ChevronRight";
import ConfirmationNumber from "@mui/icons-material/ConfirmationNumber";
import Directions from "@mui/icons-material/Directions";
import History from "@mui/icons-material/History";
import Home from "@mui/icons-material/Home";
import Info from "@mui/icons-material/Info";

const icons = {
  account: AccountCircle,
  back: ArrowBack,
  forward: ChevronRight,
  history: History,
  home: Home,
  info: Info,
  plan: Directions,
  tickets: ConfirmationNumber,
} as const;

export type IconName = keyof typeof icons;

/** Always decorative. The text or label beside it carries the meaning. */
export function Icon({ name }: { name: IconName }) {
  const Glyph = icons[name];
  return <Glyph aria-hidden />;
}
