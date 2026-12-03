import type { CSSProperties } from "react";

interface Props {
  text: string;
  className?: string;
  charClassName?: string;
  style?: CSSProperties;
  /** wrap each char in an overflow-hidden mask (for rising reveals) */
  masked?: boolean;
  as?: "span" | "h1" | "h2" | "h3" | "div";
}

/** Custom character splitter (React-native replacement for SplitText).
 *  Every character is `[data-char]` so timelines can target them. */
export default function Chars({
  text,
  className,
  charClassName = "",
  style,
  masked,
  as: Tag = "span",
}: Props) {
  return (
    <Tag className={className} style={style} aria-label={text}>
      {Array.from(text).map((ch, i) =>
        ch === " " ? (
          <span key={i} aria-hidden className="inline-block" style={{ width: "0.26em" }} />
        ) : masked ? (
          <span
            key={i}
            aria-hidden
            className="inline-block overflow-hidden align-top"
            style={{ paddingBottom: "0.08em", marginBottom: "-0.08em" }}
          >
            <span data-char className={`inline-block ${charClassName}`}>
              {ch}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden data-char className={`inline-block ${charClassName}`}>
            {ch}
          </span>
        )
      )}
    </Tag>
  );
}
