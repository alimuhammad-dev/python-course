import {
  ArrowDown, ArrowUp, ArrowUpRight, Check, ChevronDown, Code2, Copy, Download,
  Mail, Menu, Moon, Search, Server, Sparkles, Sun, Wrench, X,
} from "lucide-react";

const icons = {
  arrowDown: ArrowDown,
  arrowUp: ArrowUp,
  arrowUpRight: ArrowUpRight,
  check: Check,
  chevron: ChevronDown,
  close: X,
  code: Code2,
  copy: Copy,
  download: Download,
  mail: Mail,
  menu: Menu,
  moon: Moon,
  search: Search,
  server: Server,
  spark: Sparkles,
  sun: Sun,
  tools: Wrench,
};

export default function Icon({ name, size = 20 }) {
  const Graphic = icons[name];
  return <Graphic size={size} strokeWidth={1.75} aria-hidden="true" />;
}
