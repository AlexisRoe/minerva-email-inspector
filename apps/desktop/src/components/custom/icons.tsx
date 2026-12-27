// Gap: `minerva-ui-lib/icons` has no icons for formatting text. Drawn as the library draws its own.
import {
  Bold,
  Code,
  Heading,
  Italic,
  List,
  ListOrdered,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

function minerva(Icon: LucideIcon) {
  return function FormatIcon(props: LucideProps) {
    return (
      <Icon
        size={16}
        strokeWidth={2}
        absoluteStrokeWidth
        aria-hidden="true"
        focusable="false"
        {...props}
      />
    );
  };
}

export const BoldIcon = minerva(Bold);
export const CodeIcon = minerva(Code);
export const HeadingIcon = minerva(Heading);
export const ItalicIcon = minerva(Italic);
export const ListIcon = minerva(List);
export const ListOrderedIcon = minerva(ListOrdered);
