"use client";

import type { ToolDefinition } from "@/lib/tools-registry";
import { AadhaarPrintTool } from "./AadhaarPrintTool";
import { AddTextToImageTool } from "./AddTextToImageTool";
import { AutoIdRedactorTool } from "./AutoIdRedactorTool";
import { BgRemoverTool } from "./BgRemoverTool";
import { BlurCensorTool } from "./BlurCensorTool";
import { ColorPickerTool } from "./ColorPickerTool";
import { CombineSplitTool } from "./CombineSplitTool";
import { CropImageTool } from "./CropImageTool";
import { DpiConverterTool } from "./DpiConverterTool";
import { ExamFileCheckerTool } from "./ExamFileCheckerTool";
import { ExtractVideoFramesTool } from "./ExtractVideoFramesTool";
import { FaceExtractorTool } from "./FaceExtractorTool";
import { FaviconGeneratorTool } from "./FaviconGeneratorTool";
import { GifCompressorTool } from "./GifCompressorTool";
import { GovtExamResizerTool } from "./GovtExamResizerTool";
import { HandwrittenDeclarationTool } from "./HandwrittenDeclarationTool";
import { ImageCompressorTool } from "./ImageCompressorTool";
import { ImageConverterTool } from "./ImageConverterTool";
import { ImageEnhancerTool } from "./ImageEnhancerTool";
import { ImageResizerTool } from "./ImageResizerTool";
import { ImagesToPdfTool } from "./ImagesToPdfTool";
import { ImageToArtTool } from "./ImageToArtTool";
import { IncreaseImageSizeTool } from "./IncreaseImageSizeTool";
import { MemeGeneratorTool } from "./MemeGeneratorTool";
import { MetadataViewerTool } from "./MetadataViewerTool";
import { PanCardTool } from "./PanCardTool";
import { PassportPhotoTool } from "./PassportPhotoTool";
import { PdfCompressTool } from "./PdfCompressTool";
import { PdfCropTool } from "./PdfCropTool";
import { PdfMergeTool } from "./PdfMergeTool";
import { PdfSplitTool } from "./PdfSplitTool";
import { PdfToExcelTool } from "./PdfToExcelTool";
import { PdfToImagesTool } from "./PdfToImagesTool";
import { PdfUnlockTool } from "./PdfUnlockTool";
import { PhotoFiltersTool } from "./PhotoFiltersTool";
import { PhotoSignJoinerTool } from "./PhotoSignJoinerTool";
import { PngToIcoTool } from "./PngToIcoTool";
import { ProtectImageTool } from "./ProtectImageTool";
import { QrGeneratorTool } from "./QrGeneratorTool";
import { QrReaderTool } from "./QrReaderTool";
import { RenameImageTool } from "./RenameImageTool";
import { RotateFlipTool } from "./RotateFlipTool";
import { SignatureCleanerTool } from "./SignatureCleanerTool";
import { SignPdfTool } from "./SignPdfTool";
import { SlideshowMakerTool } from "./SlideshowMakerTool";
import { SplitGifTool } from "./SplitGifTool";
import { SscPhotoDateTool } from "./SscPhotoDateTool";
import { StlGeneratorTool } from "./StlGeneratorTool";
import { VectorizeImageTool } from "./VectorizeImageTool";
import { WatermarkStudioTool } from "./WatermarkStudioTool";

export function ToolRenderer({ tool }: { tool: ToolDefinition }) {
  switch (tool.slug) {
    case "image-compressor":
    case "compress-image-to-50kb":
    case "compress-image-to-100kb":
      return <ImageCompressorTool initialTargetKb={tool.preset?.targetKb} />;
    case "image-resizer":
      return <ImageResizerTool />;
    case "crop-image":
    case "circle-crop-image":
      return <CropImageTool circleDefault={Boolean(tool.preset?.circleMode)} />;
    case "rotate-image":
      return <RotateFlipTool />;
    case "blur-face":
      return <BlurCensorTool />;
    case "photo-filters":
      return <PhotoFiltersTool />;
    case "batch-watermark-images":
      return <WatermarkStudioTool />;
    case "bg-remover":
      return <BgRemoverTool />;
    case "image-enhancer":
      return <ImageEnhancerTool />;
    case "combine-images":
      return <CombineSplitTool />;
    case "image-color-picker":
      return <ColorPickerTool />;
    case "passport-size-photo":
      return <PassportPhotoTool />;
    case "pan-card-photo":
      return <PanCardTool />;
    case "aadhaar-card-print-setting-a4":
      return <AadhaarPrintTool />;
    case "government-photo-resizer":
      return <GovtExamResizerTool />;
    case "ssc-photo-date-adder":
      return <SscPhotoDateTool />;
    case "signature-to-transparent-png":
      return <SignatureCleanerTool />;
    case "image-dpi-converter":
      return <DpiConverterTool />;
    case "image-converter":
    case "heic-to-jpg":
    case "heic-to-png":
    case "webp-to-jpg":
    case "webp-to-png":
    case "png-to-jpg":
    case "jpg-to-png":
    case "avif-to-jpg":
    case "avif-to-png":
    case "png-to-webp":
    case "jpg-to-webp":
      return (
        <ImageConverterTool
          defaultTarget={tool.preset?.toFormat || "image/jpeg"}
          fromLabel={tool.preset?.fromFormat}
        />
      );
    case "merge-pdf":
      return <PdfMergeTool />;
    case "split-pdf":
      return <PdfSplitTool />;
    case "pdf-crop":
      return <PdfCropTool />;
    case "jpg-to-pdf":
    case "png-to-pdf":
    case "webp-to-pdf":
      return <ImagesToPdfTool sourceHint={tool.slug.split("-")[0].toUpperCase()} />;
    case "pdf-to-jpg":
      return <PdfToImagesTool defaultFormat="image/jpeg" />;
    case "pdf-to-png":
      return <PdfToImagesTool defaultFormat="image/png" />;
    case "compress-pdf":
      return <PdfCompressTool />;
    case "pdf-to-excel":
      return <PdfToExcelTool />;
    case "pdf-password-remover":
      return <PdfUnlockTool />;
    case "sign-pdf":
      return <SignPdfTool />;
    case "png-to-ico":
      return <PngToIcoTool />;
    case "photo-and-signature-joiner":
      return <PhotoSignJoinerTool />;
    case "exam-file-checker":
      return <ExamFileCheckerTool />;
    case "handwritten-declaration-resizer":
      return <HandwrittenDeclarationTool />;
    case "image-metadata-viewer":
      return <MetadataViewerTool />;
    case "qr-code-generator":
      return <QrGeneratorTool />;
    case "favicon-generator":
      return <FaviconGeneratorTool />;
    case "image-to-art":
      return <ImageToArtTool />;
    case "3d-text-to-stl-generator":
      return <StlGeneratorTool mode="text" />;
    case "svg-to-stl":
      return <StlGeneratorTool mode="svg" />;
    case "face-extractor":
      return <FaceExtractorTool />;
    case "split-gif":
      return <SplitGifTool />;
    case "compress-gif":
      return <GifCompressorTool />;
    case "auto-id-redactor":
      return <AutoIdRedactorTool />;
    case "increase-image-size-in-kb":
      return <IncreaseImageSizeTool />;
    case "extract-frames-from-video":
      return <ExtractVideoFramesTool />;
    case "slideshow-maker":
      return <SlideshowMakerTool />;
    case "meme-generator":
      return <MemeGeneratorTool />;
    case "qr-code-reader":
      return <QrReaderTool />;
    case "protect-image":
      return <ProtectImageTool />;
    case "rename-image":
      return <RenameImageTool />;
    case "vectorize-image":
      return <VectorizeImageTool />;
    case "add-text-to-image":
      return <AddTextToImageTool />;
    default:
      return <ImageConverterTool />;
  }
}
