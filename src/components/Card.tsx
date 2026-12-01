import { slugifyStr } from "@utils/slugify";
import Datetime from "./Datetime";
import type { CollectionEntry } from "astro:content";

export interface Props {
  href?: string;
  frontmatter: CollectionEntry<"blog">["data"];
  secHeading?: boolean;
}

export default function Card({ href, frontmatter, secHeading = true }: Props) {
  const { title, pubDatetime, modDatetime, description } = frontmatter;

  const headerProps = {
    style: { viewTransitionName: slugifyStr(title) },
    className:
      "text-[1.1875rem] font-medium leading-snug decoration-skin-accent decoration-1 underline-offset-[5px] group-hover:underline",
  };

  return (
    <li className="border-t border-skin-line py-5 last:border-b">
      <a href={href} className="group block text-skin-base no-underline">
        {secHeading ? (
          <h2 {...headerProps}>{title}</h2>
        ) : (
          <h3 {...headerProps}>{title}</h3>
        )}
      </a>
      <Datetime
        pubDatetime={pubDatetime}
        modDatetime={modDatetime}
        className="mt-1"
      />
      {description && (
        <p className="mt-2 text-base leading-relaxed text-skin-soft">
          {description}
        </p>
      )}
    </li>
  );
}
