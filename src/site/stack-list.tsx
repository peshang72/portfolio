/** A Project's stack as small pills: on its card and in its Case Study's facts. */
export function StackList({ stack, className = "" }: { stack: string[]; className?: string }) {
  return (
    <ul aria-label="Stack" className={`flex flex-wrap gap-1.5 ${className}`}>
      {stack.map((item) => (
        <li key={item} className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[11px] text-muted">
          {item}
        </li>
      ))}
    </ul>
  );
}
