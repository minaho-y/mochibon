type BookCoverProps = {
  title: string;
  className?: string;
};

// 表紙の画像が無いときの、書名入りの代わりの表紙
export function BookCover({ title, className = "" }: BookCoverProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center overflow-hidden rounded-cover border border-line bg-container p-1.5 ${className}`}
    >
      <p className="line-clamp-4 text-center wrap-anywhere font-serif text-[10px] leading-[14px] font-medium text-muted">
        {title}
      </p>
    </div>
  );
}
