import Accessible from "@mui/icons-material/Accessible";
import AccountCircle from "@mui/icons-material/AccountCircleOutlined";
import ArrowBack from "@mui/icons-material/ArrowBack";
import Check from "@mui/icons-material/Check";
import CheckCircle from "@mui/icons-material/CheckCircle";
import ChevronRight from "@mui/icons-material/ChevronRight";
import ConfirmationNumber from "@mui/icons-material/ConfirmationNumberOutlined";
import Close from "@mui/icons-material/Close";
import CreditCard from "@mui/icons-material/CreditCardOutlined";
import Delete from "@mui/icons-material/DeleteOutlined";
import Directions from "@mui/icons-material/DirectionsOutlined";
import DirectionsWalk from "@mui/icons-material/DirectionsWalk";
import DirectionsBus from "@mui/icons-material/DirectionsBusOutlined";
import ErrorFilled from "@mui/icons-material/Error";
import ExpandMore from "@mui/icons-material/ExpandMore";
import History from "@mui/icons-material/History";
import Home from "@mui/icons-material/HomeOutlined";
import Info from "@mui/icons-material/InfoOutlined";
import NotAccessible from "@mui/icons-material/NotAccessible";
import Notifications from "@mui/icons-material/NotificationsOutlined";
import Person from "@mui/icons-material/Person";
import Star from "@mui/icons-material/Star";
import StarBorder from "@mui/icons-material/StarBorder";
import SwapVert from "@mui/icons-material/SwapVert";
import Train from "@mui/icons-material/TrainOutlined";
import TrendingFlat from "@mui/icons-material/TrendingFlat";
import Wc from "@mui/icons-material/Wc";
import { createSvgIcon } from "@mui/material/utils";

/** The kit's pound sign has no coin around it. */
const Cash = createSvgIcon(
  <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M14.5 9c-.3-1.2-1.2-1.8-2.2-1.8-1.3 0-2.1.9-2.1 2.2 0 1.9.8 2.6.3 5.1-.1.7-.5 1.3-1 1.8h5.2M9 12.2h4" />
  </g>,
  "Cash",
);

const icons = {
  account: AccountCircle,
  alert: ErrorFilled,
  back: ArrowBack,
  bus: DirectionsBus,
  card: CreditCard,
  cash: Cash,
  check: Check,
  close: Close,
  delete: Delete,
  direct: TrendingFlat,
  expand: ExpandMore,
  forward: ChevronRight,
  good: CheckCircle,
  history: History,
  home: Home,
  info: Info,
  notifications: Notifications,
  notStepFree: NotAccessible,
  person: Person,
  plan: Directions,
  rail: Train,
  save: StarBorder,
  saved: Star,
  stepFree: Accessible,
  swap: SwapVert,
  tickets: ConfirmationNumber,
  toilets: Wc,
  walk: DirectionsWalk,
} as const;

export type IconName = keyof typeof icons;

/** Always decorative. The text or label beside it carries the meaning. */
export function Icon({ name }: { name: IconName }) {
  const Glyph = icons[name];
  return <Glyph aria-hidden />;
}
