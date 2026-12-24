import Accessible from "@mui/icons-material/Accessible";
import AccountCircle from "@mui/icons-material/AccountCircleOutlined";
import ArrowBack from "@mui/icons-material/ArrowBack";
import Check from "@mui/icons-material/Check";
import ChevronRight from "@mui/icons-material/ChevronRight";
import ConfirmationNumber from "@mui/icons-material/ConfirmationNumberOutlined";
import Close from "@mui/icons-material/Close";
import CreditCard from "@mui/icons-material/CreditCardOutlined";
import Delete from "@mui/icons-material/DeleteOutlined";
import Directions from "@mui/icons-material/DirectionsOutlined";
import DirectionsBus from "@mui/icons-material/DirectionsBusOutlined";
import ErrorFilled from "@mui/icons-material/Error";
import History from "@mui/icons-material/History";
import Home from "@mui/icons-material/HomeOutlined";
import Info from "@mui/icons-material/InfoOutlined";
import NotAccessible from "@mui/icons-material/NotAccessible";
import Notifications from "@mui/icons-material/NotificationsOutlined";
import Star from "@mui/icons-material/Star";
import StarBorder from "@mui/icons-material/StarBorder";
import SwapVert from "@mui/icons-material/SwapVert";
import Train from "@mui/icons-material/TrainOutlined";

const icons = {
  account: AccountCircle,
  alert: ErrorFilled,
  back: ArrowBack,
  bus: DirectionsBus,
  card: CreditCard,
  check: Check,
  close: Close,
  delete: Delete,
  forward: ChevronRight,
  history: History,
  home: Home,
  info: Info,
  notifications: Notifications,
  notStepFree: NotAccessible,
  plan: Directions,
  rail: Train,
  save: StarBorder,
  saved: Star,
  stepFree: Accessible,
  swap: SwapVert,
  tickets: ConfirmationNumber,
} as const;

export type IconName = keyof typeof icons;

/** Always decorative. The text or label beside it carries the meaning. */
export function Icon({ name }: { name: IconName }) {
  const Glyph = icons[name];
  return <Glyph aria-hidden />;
}
