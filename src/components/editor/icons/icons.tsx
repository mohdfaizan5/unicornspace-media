import {
  AlignCenter as LAlignCenter,
  AlignJustify as LAlignJustify,
  AlignLeft as LAlignLeft,
  AlignRight as LAlignRight,
  Bold as LBold,
  Code as LCode,
  Heading1 as LHeading1,
  Heading2 as LHeading2,
  Heading3 as LHeading3,
  Heading4 as LHeading4,
  Heading5 as LHeading5,
  Heading6 as LHeading6,
  Highlighter as LHighlighter,
  Italic as LItalic,
  Link as LLink,
  Link2Off as LLink2Off,
  List as LList,
  ListOrdered as LListOrdered,
  Minus as LMinus,
  Redo2 as LRedo2,
  RemoveFormatting as LRemoveFormatting,
  SquareCode as LSquareCode,
  Strikethrough as LStrikethrough,
  Subscript as LSubscript,
  Superscript as LSuperscript,
  TextQuote as LTextQuote,
  Underline as LUnderline,
  Undo2 as LUndo2,
} from "lucide-react";
import React from "react";

import type { RichTextEditorIcons } from "./icon-types";
import { DEFAULT_LANGUAGE_ICONS } from "./language-icons";

// ---------------------------------------------------------------------------
// Embed toolbar icons (used by ResizableNodeView / EmbedToolbar)
// ---------------------------------------------------------------------------

type AlignDir = "left" | "center" | "right";

export const ALIGN_PATHS: Record<AlignDir, React.ReactNode> = {
  center: (
    <>
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="17" y1="12" x2="7" y2="12" />
      <line x1="19" y1="18" x2="5" y2="18" />
    </>
  ),
  left: (
    <>
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="15" y1="12" x2="3" y2="12" />
      <line x1="17" y1="18" x2="3" y2="18" />
    </>
  ),
  right: (
    <>
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="21" y1="12" x2="9" y2="12" />
      <line x1="21" y1="18" x2="7" y2="18" />
    </>
  ),
};

export type { AlignDir };

export const AlignIcon = ({ dir }: { dir: AlignDir }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="rte-editor-icon"
  >
    {ALIGN_PATHS[dir]}
  </svg>
);

export const EditUrlIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="rte-editor-icon"
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

export const OpenInYouTubeIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="rte-editor-icon"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

export const DeleteEmbedIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="rte-editor-icon"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const iconProps = { className: "rte-editor-icon" };

export const DEFAULT_ICONS: RichTextEditorIcons = {
  alignCenterControlIcon: (
    <LAlignCenter {...iconProps} />
  ),
  alignJustifyControlIcon: (
    <LAlignJustify {...iconProps} />
  ),
  alignLeftControlIcon: (
    <LAlignLeft {...iconProps} />
  ),
  alignRightControlIcon: (
    <LAlignRight {...iconProps} />
  ),
  blockquoteControlIcon: (
    <LTextQuote {...iconProps} />
  ),
  boldControlIcon: (
    <LBold {...iconProps} />
  ),
  bulletListControlIcon: (
    <LList {...iconProps} />
  ),
  clearFormattingControlIcon: (
    <LRemoveFormatting {...iconProps} />
  ),
  codeBlockControlIcon: (
    <LSquareCode {...iconProps} />
  ),
  codeControlIcon: (
    <LCode {...iconProps} />
  ),
  h1ControlIcon: (
    <LHeading1 {...iconProps} />
  ),
  h2ControlIcon: (
    <LHeading2 {...iconProps} />
  ),
  h3ControlIcon: (
    <LHeading3 {...iconProps} />
  ),
  h4ControlIcon: (
    <LHeading4 {...iconProps} />
  ),
  h5ControlIcon: (
    <LHeading5 {...iconProps} />
  ),
  h6ControlIcon: (
    <LHeading6 {...iconProps} />
  ),
  highlightControlIcon: (
    <LHighlighter {...iconProps} />
  ),
  hrControlIcon: (
    <LMinus {...iconProps} />
  ),
  italicControlIcon: (
    <LItalic {...iconProps} />
  ),
  languageIcons: DEFAULT_LANGUAGE_ICONS,
  linkControlIcon: (
    <LLink {...iconProps} />
  ),
  orderedListControlIcon: (
    <LListOrdered {...iconProps} />
  ),
  redoControlIcon: (
    <LRedo2 {...iconProps} />
  ),
  strikeControlIcon: (
    <LStrikethrough {...iconProps} />
  ),
  subscriptControlIcon: (
    <LSubscript {...iconProps} />
  ),
  superscriptControlIcon: (
    <LSuperscript {...iconProps} />
  ),
  underlineControlIcon: (
    <LUnderline {...iconProps} />
  ),
  undoControlIcon: (
    <LUndo2 {...iconProps} />
  ),
  unlinkControlIcon: (
    <LLink2Off {...iconProps} />
  ),
};
