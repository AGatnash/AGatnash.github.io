interface DatetimesProps {
  pubDatetime: string | Date;
  modDatetime: string | Date | undefined | null;
}

interface Props extends DatetimesProps {
  size?: "sm" | "lg";
  className?: string;
}

export default function Datetime({
  pubDatetime,
  modDatetime,
  size = "sm",
  className = "",
}: Props) {
  const updated = Boolean(modDatetime && modDatetime > pubDatetime);
  const date = new Date(updated ? modDatetime! : pubDatetime);

  return (
    <p
      className={`text-skin-muted ${
        size === "sm" ? "text-[0.9375rem]" : "text-base"
      } ${className}`.trim()}
    >
      {updated ? "Updated " : <span className="sr-only">Published </span>}
      <time dateTime={date.toISOString()}>
        {date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </time>
    </p>
  );
}
