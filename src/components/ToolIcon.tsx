import {
  Box,
  CalendarPlus,
  Circle,
  Clapperboard,
  Combine,
  CreditCard,
  Crop,
  Eraser,
  EyeOff,
  FileArchive,
  FileImage,
  FilePlus2,
  FileSignature,
  FileUp,
  Film,
  Gauge,
  Globe,
  GraduationCap,
  IdCard,
  LayoutGrid,
  Lock,
  Maximize2,
  Minimize2,
  Palette,
  PenTool,
  Pipette,
  Printer,
  QrCode,
  Repeat,
  RotateCw,
  ScanFace,
  ScanLine,
  ScanText,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Smile,
  Sparkles,
  Spline,
  Stamp,
  Table2,
  Type,
  Unlock,
} from "lucide-react";
import type { ToolIconKey } from "@/lib/tools-registry";

export function ToolIcon({ name, className = "w-5 h-5" }: { name: ToolIconKey; className?: string }) {
  switch (name) {
    case "minimize":
      return <Minimize2 className={className} />;
    case "maximize":
      return <Maximize2 className={className} />;
    case "crop":
      return <Crop className={className} />;
    case "circle":
      return <Circle className={className} />;
    case "rotate":
      return <RotateCw className={className} />;
    case "eye-off":
      return <EyeOff className={className} />;
    case "sliders":
      return <SlidersHorizontal className={className} />;
    case "stamp":
      return <Stamp className={className} />;
    case "eraser":
      return <Eraser className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "layout-grid":
      return <LayoutGrid className={className} />;
    case "pipette":
      return <Pipette className={className} />;
    case "id-card":
      return <IdCard className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "printer":
      return <Printer className={className} />;
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "calendar-plus":
      return <CalendarPlus className={className} />;
    case "pen-tool":
      return <PenTool className={className} />;
    case "gauge":
      return <Gauge className={className} />;
    case "repeat":
      return <Repeat className={className} />;
    case "smartphone":
      return <Smartphone className={className} />;
    case "file-image":
      return <FileImage className={className} />;
    case "combine":
      return <Combine className={className} />;
    case "scissors":
      return <Scissors className={className} />;
    case "file-plus":
      return <FilePlus2 className={className} />;
    case "table":
      return <Table2 className={className} />;
    case "unlock":
      return <Unlock className={className} />;
    case "file-archive":
      return <FileArchive className={className} />;
    case "shield-check":
      return <ShieldCheck className={className} />;
    case "qr-code":
      return <QrCode className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "palette":
      return <Palette className={className} />;
    case "box":
      return <Box className={className} />;
    case "scan-face":
      return <ScanFace className={className} />;
    case "film":
      return <Film className={className} />;
    case "clapperboard":
      return <Clapperboard className={className} />;
    case "smile":
      return <Smile className={className} />;
    case "scan-line":
      return <ScanLine className={className} />;
    case "lock":
      return <Lock className={className} />;
    case "file-signature":
      return <FileSignature className={className} />;
    case "bezier":
      return <Spline className={className} />;
    case "type":
      return <Type className={className} />;
    case "scan-text":
      return <ScanText className={className} />;
    case "file-up":
      return <FileUp className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
