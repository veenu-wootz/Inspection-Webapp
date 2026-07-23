// Re-exports lucide-react-native under the same names the web app's lucide-react
// import uses. The installed lucide-react-native major version renamed a few
// icons (CircleHelp -> CircleQuestionMark, MoreVertical -> EllipsisVertical,
// AlertCircle -> CircleAlert, CheckCircle -> CircleCheckBig, XCircle -> CircleX);
// aliasing them back here keeps every screen's imports identical to the web app.
export {
  ArrowLeft, ChevronLeft, ChevronRight, ChevronDown, Ruler, Eye, FlaskConical,
  Camera, MessageSquare, X, ListTree, Pencil, Search, Plus, ClipboardList,
  User, Calendar, ShieldCheck, CircleCheck, SlidersHorizontal, Check, Send,
  Copy, FileText, Trash2, Upload, Link2, Bell, Download, Printer,
  Briefcase, Boxes, Activity, LayoutTemplate, Maximize2,
  House as Home,
  CircleQuestionMark as CircleHelp,
  EllipsisVertical as MoreVertical,
  CircleAlert as AlertCircle,
  CircleCheckBig as CheckCircle,
  CircleX as XCircle,
} from "lucide-react-native";
