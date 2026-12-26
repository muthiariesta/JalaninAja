import {
  ArrowRight as PhArrowRight, ArrowsClockwise, Camera as PhCamera, CaretDown, CaretLeft, CaretRight, Check as PhCheck, CircleNotch, Clock as PhClock, Flag as PhFlag, Crosshair, Eye as PhEye, EyeSlash,
  MagnifyingGlass, MapPin as PhMapPin, PencilSimple, Plus as PhPlus, SignOut, Star as PhStar, ThumbsDown as PhThumbsDown, ThumbsUp as PhThumbsUp, Trash, X as PhX,
} from "@phosphor-icons/react/ssr";
import type { Icon, IconProps, IconWeight } from "@phosphor-icons/react";

/** Ikon garis hanya untuk tombol kecil. Ikon yang bercerita memakai <Art>. */
const make = (Base: Icon, weight: IconWeight = "bold") => function UiIcon(props: IconProps) { return <Base weight={weight} aria-hidden {...props} />; };

export const ArrowRight = make(PhArrowRight);
export const Refresh = make(ArrowsClockwise);
export const Camera = make(PhCamera, "fill");
export const ChevronDown = make(CaretDown);
export const ChevronLeft = make(CaretLeft);
export const ChevronRight = make(CaretRight);
export const Check = make(PhCheck);
export const Clock = make(PhClock);
export const Flag = make(PhFlag, "fill");
export const Spinner = make(CircleNotch);
export const Locate = make(Crosshair);
export const Eye = make(PhEye, "fill");
export const EyeOff = make(EyeSlash, "fill");
export const Search = make(MagnifyingGlass);
export const MapPin = make(PhMapPin, "fill");
export const Pencil = make(PencilSimple, "fill");
export const Plus = make(PhPlus);
export const LogOut = make(SignOut);
export const Star = make(PhStar, "fill");
export const ThumbsDown = make(PhThumbsDown, "fill");
export const ThumbsUp = make(PhThumbsUp, "fill");
export const Trash2 = make(Trash, "fill");
export const X = make(PhX);
