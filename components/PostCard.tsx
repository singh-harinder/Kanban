type Post = {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readingTime?: string;
};

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="bg-[var(--card)] rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.35)] overflow-hidden border border-[rgba(255,255,255,0.03)] hover:translate-y-[-4px] transition-transform">
      <div className="h-2 soft-gradient" />
      <div className="p-6">
        <h3 className="text-lg sm:text-xl font-semibold text-white">{post.title}</h3>
        <p className="mt-3 text-[rgba(255,255,255,0.85)] text-sm">{post.excerpt}</p>
        <div className="mt-5 flex items-center justify-between text-sm text-[rgba(255,255,255,0.7)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[rgba(255,255,255,0.03)] rounded-full flex items-center justify-center text-[rgba(255,255,255,0.6)]">A</div>
            <div>
              <div className="text-white font-medium">{post.author}</div>
              <div className="text-[rgba(255,255,255,0.6)] text-xs">{post.date}</div>
            </div>
          </div>
          <div className="text-white font-medium">{post.readingTime ?? '3 min read'}</div>
        </div>
      </div>
    </article>
  );
}
